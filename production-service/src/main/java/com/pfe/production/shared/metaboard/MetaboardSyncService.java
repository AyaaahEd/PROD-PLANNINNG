package com.pfe.production.shared.metaboard;

import com.pfe.production.domain.form.CreateFormRequest;
import com.pfe.production.domain.form.Form;
import com.pfe.production.domain.form.FormService;
import com.pfe.production.domain.orderitem.CreateOrderItemRequest;
import com.pfe.production.domain.orderitem.OrderItem;
import com.pfe.production.domain.orderitem.OrderItemService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.io.*;
import java.nio.file.*;
import java.util.*;
import java.util.zip.ZipEntry;
import java.util.zip.ZipInputStream;

/**
 * Scheduled service that polls the Metaboard FTP server for new ZIP files,
 * extracts XML layouts, and creates Forms + OrderItems in the system.
 *
 * <p>
 * Runs every 30 seconds (matching the PHP daemon's sleep cycle).
 * Enabled only when {@code metaboard.sync.enabled=true} in configuration.
 * </p>
 *
 * <p>
 * Flow per ZIP file:
 * </p>
 * <ol>
 * <li>Download ZIP from FTP</li>
 * <li>Extract to temp directory → XML layout + PNG images</li>
 * <li>Parse XML to get form dimensions + placed objects</li>
 * <li>For each placed object: create or find OrderItem (with prefix-based
 * routing)</li>
 * <li>Create Form with linked OrderItems</li>
 * <li>Move processed ZIP on FTP</li>
 * <li>Cleanup local temp files</li>
 * </ol>
 */
@Service
@ConditionalOnProperty(name = "metaboard.sync.enabled", havingValue = "true")
public class MetaboardSyncService {

    private static final Logger log = LoggerFactory.getLogger(MetaboardSyncService.class);

    private final MetaboardFtpClient ftpClient;
    private final MetaboardXmlParser xmlParser;
    private final OrderSourceRouter orderSourceRouter;
    private final FormService formService;
    private final OrderItemService orderItemService;

    public MetaboardSyncService(
            MetaboardFtpClient ftpClient,
            MetaboardXmlParser xmlParser,
            OrderSourceRouter orderSourceRouter,
            FormService formService,
            OrderItemService orderItemService) {
        this.ftpClient = ftpClient;
        this.xmlParser = xmlParser;
        this.orderSourceRouter = orderSourceRouter;
        this.formService = formService;
        this.orderItemService = orderItemService;
    }

    /**
     * Main sync loop — runs every 30 seconds.
     */
    @Scheduled(fixedDelay = 30000)
    public void syncFromMetaboard() {
        log.debug("Starting Metaboard sync cycle...");

        List<Path> zipFiles = ftpClient.downloadZipFiles();
        if (zipFiles.isEmpty()) {
            log.debug("No new ZIP files to process");
            return;
        }

        log.info("Processing {} ZIP file(s) from Metaboard", zipFiles.size());

        for (Path zipPath : zipFiles) {
            try {
                processZipFile(zipPath);
                // Move processed file on FTP
                ftpClient.moveToProcessed(zipPath.getFileName().toString());
                log.info("Successfully processed: {}", zipPath.getFileName());
            } catch (Exception e) {
                log.error("Failed to process ZIP: {}", zipPath.getFileName(), e);
            } finally {
                // Cleanup local temp file
                cleanupLocalFile(zipPath);
            }
        }
    }

    /**
     * Processes a single ZIP file: extract → parse XML → create entities.
     */
    private void processZipFile(Path zipPath) throws IOException {
        // Extract ZIP to temp directory
        Path extractDir = zipPath.getParent().resolve(
                zipPath.getFileName().toString().replace(".zip", ""));
        extractZip(zipPath, extractDir);

        // Find the XML layout file
        File xmlFile = findXmlFile(extractDir);
        if (xmlFile == null) {
            log.warn("No XML layout file found in ZIP: {}", zipPath.getFileName());
            return;
        }

        // Parse the XML
        ParsedForm parsedForm = xmlParser.parseLayout(xmlFile);

        // Process each placed object → create or find OrderItems
        List<String> orderItemIds = new ArrayList<>();
        for (ParsedPlacedObject po : parsedForm.placedObjects()) {
            String orderItemId = processPlacedObject(po, parsedForm);
            if (orderItemId != null) {
                orderItemIds.add(orderItemId);
            }
        }

        // Create the Form
        createFormFromParsed(parsedForm, orderItemIds, hasReprints(parsedForm));

        // Cleanup extracted directory
        deleteDirectory(extractDir);
    }

    /**
     * Processes a single placed object — creates or finds the corresponding
     * OrderItem.
     */
    private String processPlacedObject(ParsedPlacedObject po, ParsedForm form) {
        String componentName = po.isReprint() ? po.originalComponentName() : po.componentName();

        // Route to appropriate data source and fetch order data
        String orderNumber = orderSourceRouter.fetchOrderData(componentName);

        // Check if OrderItem already exists
        Optional<OrderItem> existing = orderItemService.getOrderItemByItemId(componentName);

        if (existing.isPresent()) {
            OrderItem item = existing.get();

            // Handle reprints
            if (po.isReprint()) {
                log.info("Reprint detected for {}, updating reprint state", componentName);
                orderItemService.requestReprint(item.getId(), "Reprint from Metaboard: " + po.componentName());
            }

            return item.getId();
        }

        // Create new OrderItem
        try {
            CreateOrderItemRequest request = new CreateOrderItemRequest(
                    componentName,
                    orderNumber,
                    null, // thumbnail — could be set from PNG images in ZIP
                    null, // promiseAvailableDate
                    null // configurationProperties — would come from external APIs
            );

            OrderItem created = orderItemService.createOrderItem(request);
            log.info("Created OrderItem: {} (source: {})",
                    componentName, orderSourceRouter.resolveSource(componentName));
            return created.getId();

        } catch (Exception e) {
            log.error("Failed to create OrderItem for {}: {}", componentName, e.getMessage());
            return null;
        }
    }

    /**
     * Creates a Form entity from the parsed Metaboard data.
     */
    private void createFormFromParsed(ParsedForm parsed, List<String> orderItemIds, boolean isReprint) {
        Form.Size size = new Form.Size();
        size.setWidth(parsed.formWidth());
        size.setHeight(parsed.formHeight());

        // Default capacity time
        Form.CapacityTime capacityTime = new Form.CapacityTime();
        capacityTime.setPrintingTime(0);
        capacityTime.setCuttingTime(0);

        // Default thumbnail (placeholder)
        Form.FileMeta thumbnail = new Form.FileMeta();
        thumbnail.setUrl("");
        thumbnail.setFileName("metaboard-import");

        // Default steps (will be determined by workflow engine based on quality)
        List<Form.Step> steps = List.of(
                createStep("PRINTING", 1),
                createStep("CUTTING", 2));

        CreateFormRequest request = new CreateFormRequest(
                thumbnail,
                parsed.repetitionCount(),
                size,
                capacityTime,
                steps,
                orderItemIds,
                List.of(), // configurationProperties — would be populated from external APIs
                isReprint);

        try {
            Form created = formService.createForm(request);
            log.info("Created Form {} from Metaboard ({}x{}, {} items, reprint={})",
                    created.getFormNumber(), parsed.formWidth(), parsed.formHeight(),
                    orderItemIds.size(), isReprint);
        } catch (Exception e) {
            log.error("Failed to create Form from Metaboard: {}", e.getMessage());
        }
    }

    private Form.Step createStep(String name, int order) {
        Form.Step step = new Form.Step();
        step.setName(name);
        step.setOrder(order);
        return step;
    }

    private boolean hasReprints(ParsedForm form) {
        return form.placedObjects().stream().anyMatch(ParsedPlacedObject::isReprint);
    }

    // ===== File Utilities =====

    private void extractZip(Path zipPath, Path extractDir) throws IOException {
        Files.createDirectories(extractDir);

        try (ZipInputStream zis = new ZipInputStream(new FileInputStream(zipPath.toFile()))) {
            ZipEntry entry;
            while ((entry = zis.getNextEntry()) != null) {
                Path outputPath = extractDir.resolve(entry.getName()).normalize();

                // Security: prevent zip slip
                if (!outputPath.startsWith(extractDir)) {
                    throw new IOException("Zip entry outside of target dir: " + entry.getName());
                }

                if (entry.isDirectory()) {
                    Files.createDirectories(outputPath);
                } else {
                    Files.createDirectories(outputPath.getParent());
                    try (OutputStream os = new BufferedOutputStream(
                            new FileOutputStream(outputPath.toFile()))) {
                        zis.transferTo(os);
                    }
                }
                zis.closeEntry();
            }
        }
    }

    private File findXmlFile(Path dir) {
        File[] xmlFiles = dir.toFile().listFiles(
                (d, name) -> name.toLowerCase().endsWith(".xml"));
        if (xmlFiles != null && xmlFiles.length > 0) {
            return xmlFiles[0];
        }

        // Search one level deep (in case XML is in subfolder)
        File[] subdirs = dir.toFile().listFiles(File::isDirectory);
        if (subdirs != null) {
            for (File subdir : subdirs) {
                xmlFiles = subdir.listFiles(
                        (d, name) -> name.toLowerCase().endsWith(".xml"));
                if (xmlFiles != null && xmlFiles.length > 0) {
                    return xmlFiles[0];
                }
            }
        }
        return null;
    }

    private void deleteDirectory(Path dir) {
        try {
            if (Files.exists(dir)) {
                try (var stream = Files.walk(dir)) {
                    stream.sorted(Comparator.reverseOrder())
                            .map(Path::toFile)
                            .forEach(File::delete);
                }
            }
        } catch (IOException e) {
            log.warn("Failed to cleanup directory: {}", dir, e);
        }
    }

    private void cleanupLocalFile(Path file) {
        try {
            Files.deleteIfExists(file);
        } catch (IOException e) {
            log.warn("Failed to delete local file: {}", file, e);
        }
    }
}
