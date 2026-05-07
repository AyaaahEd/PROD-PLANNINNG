package com.pfe.production.shared.config.service;

import com.pfe.production.domain.form.model.Form;
import com.pfe.production.domain.form.repository.FormRepository;
import com.pfe.production.domain.formversion.model.FormVersion;
import com.pfe.production.domain.formversion.repository.FormVersionRepository;
import com.pfe.production.domain.orderitem.model.OrderItem;
import com.pfe.production.domain.orderitem.repository.OrderItemRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Random;

/**
 * Generates test data for local development.
 * Equivalent of the legacy {@code bin/fake/metaboard.php} and
 * {@code bin/test.php}.
 *
 * <p>
 * Controlled via {@code app.init.seed-test-data=true}.
 * </p>
 * <p>
 * Can also be triggered via API endpoint (see controller).
 * </p>
 */
@Component
public class TestDataGenerator {

    private static final Logger log = LoggerFactory.getLogger(TestDataGenerator.class);

    private final FormRepository formRepository;
    private final FormVersionRepository formVersionRepository;
    private final OrderItemRepository orderItemRepository;

    @Value("${app.init.seed-test-data:false}")
    private boolean seedOnStartup;

    private final Random random = new Random();
    private int formCounter = 230000;

    public TestDataGenerator(FormRepository formRepository,
            FormVersionRepository formVersionRepository,
            OrderItemRepository orderItemRepository) {
        this.formRepository = formRepository;
        this.formVersionRepository = formVersionRepository;
        this.orderItemRepository = orderItemRepository;
    }

    /**
     * Generates a fake form + order item (like {@code bin/fake/metaboard.php}).
     *
     * @return the created Form
     */
    public Form generateFakeForm() {
        formCounter++;
        String formNumber = String.valueOf(formCounter);

        // Create OrderItem
        OrderItem item = new OrderItem();
        item.setItemId("TEST-" + formCounter);
        item.setOrderNumber("ORD-" + formCounter);
        item.setPoNumber("IPO_" + (200000 + random.nextInt(99999)));
        item.setQuantity(random.nextInt(20) + 1);
        item.setExactQuantity(false);
        item.setState(OrderItem.OrderItemState.WAITING_FOR_MANUFACTURING);
        item.setReprint(false);
        item.setClosed(false);
        item.setDeleted(false);
        item.setCreatedBy("test-generator");
        item.setCreatedAt(LocalDateTime.now());
        item.setUpdatedAt(LocalDateTime.now());

        // Configuration properties
        String[] qualities = { "0700", "0600", "0201", "0334", "0413", "0705" };
        String quality = qualities[random.nextInt(qualities.length)];
        boolean hasBorder = random.nextBoolean();

        List<OrderItem.ConfigurationProperty> configs = new ArrayList<>();
        OrderItem.ConfigurationProperty qualityProp = new OrderItem.ConfigurationProperty();
        qualityProp.setType("quality");
        qualityProp.setCode("quality");
        qualityProp.setLabel(quality);
        configs.add(qualityProp);

        OrderItem.ConfigurationProperty borderProp = new OrderItem.ConfigurationProperty();
        borderProp.setType("border");
        borderProp.setCode("border");
        borderProp.setLabel(hasBorder ? "true" : "false");
        configs.add(borderProp);

        item.setConfigurationProperties(configs);
        OrderItem savedItem = orderItemRepository.save(item);

        // Create Form
        Form form = new Form();
        form.setFormNumber(formNumber);
        Form.Size size = new Form.Size();
        size.setWidth(1.0 + random.nextDouble() * 1.5); // 1.0m – 2.5m
        size.setHeight(0.2 + random.nextDouble() * 0.8); // 0.2m – 1.0m
        size.setUnit("m");
        form.setSize(size);
        form.setRepetition(random.nextInt(15) + 1);
        form.setState(Form.FormState.WAITING_FOR_MANUFACTURING);
        form.setOrderItemIds(List.of(savedItem.getId()));
        form.setDeleted(false);
        form.setCreatedAt(LocalDateTime.now());
        form.setUpdatedAt(LocalDateTime.now());
        Form savedForm = formRepository.save(form);

        // Link form to order item
        savedItem.setFormIds(List.of(savedForm.getId()));
        orderItemRepository.save(savedItem);

        // Create FormVersion
        FormVersion version = new FormVersion();
        version.setFormId(savedForm.getId());
        version.setFormNumber(formNumber);
        version.setVersionNumber(1);
        version.setQuality(quality);
        version.setHasBorder(hasBorder);
        version.setState(FormVersion.FormVersionState.WAITING_FOR_MANUFACTURING);
        version.setRepetition(form.getRepetition());
        version.setDeleted(false);
        version.setCreatedAt(LocalDateTime.now());
        version.setUpdatedAt(LocalDateTime.now());
        formVersionRepository.save(version);

        log.info("Generated fake form: formNumber={}, quality={}, border={}, qty={}",
                formNumber, quality, hasBorder, item.getQuantity());
        return savedForm;
    }

    /**
     * Generates a fake reprint (like
     * {@code bin/fake/metaboard.php true IPO_123 5}).
     *
     * @param poNumber the PO number for the reprint
     * @param quantity the reprint quantity
     * @return the created reprint OrderItem
     */
    public OrderItem generateFakeReprint(String poNumber, int quantity) {
        formCounter++;

        OrderItem item = new OrderItem();
        item.setItemId("TEST-R-" + formCounter);
        item.setOrderNumber("ORD-R-" + formCounter);
        item.setPoNumber(poNumber);
        item.setQuantity(quantity);
        item.setExactQuantity(true);
        item.setState(OrderItem.OrderItemState.WAITING_FOR_MANUFACTURING);
        item.setReprint(true);
        item.setReprintStatus(OrderItem.ReprintStatus.NEW);

        OrderItem.ReprintState rs = new OrderItem.ReprintState();
        rs.setRequested(true);
        rs.setRequestedAt(LocalDateTime.now());
        rs.setReason("Test reprint");
        rs.setPushed(false);
        item.setReprintState(rs);

        item.setClosed(false);
        item.setDeleted(false);
        item.setCreatedBy("test-generator");
        item.setCreatedAt(LocalDateTime.now());
        item.setUpdatedAt(LocalDateTime.now());

        OrderItem saved = orderItemRepository.save(item);
        log.info("Generated fake reprint: po={}, qty={}", poNumber, quantity);
        return saved;
    }

    /**
     * Generates bulk test data (like {@code bin/test.php}).
     *
     * @param count number of forms to generate
     * @return number of forms created
     */
    public int generateBulkTestData(int count) {
        log.info("Generating {} bulk test forms...", count);
        for (int i = 0; i < count; i++) {
            generateFakeForm();
        }
        log.info("Bulk generation complete: {} forms", count);
        return count;
    }
}


