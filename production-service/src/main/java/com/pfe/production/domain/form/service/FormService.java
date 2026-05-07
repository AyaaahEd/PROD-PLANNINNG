package com.pfe.production.domain.form.service;

import com.pfe.production.domain.form.dto.CreateFormRequest;
import com.pfe.production.domain.form.model.Form;
import com.pfe.production.domain.form.repository.FormRepository;
import com.pfe.production.domain.form.validator.FormValidator;
import com.pfe.production.domain.form.dto.FormResponse;
import com.pfe.production.domain.orderitem.repository.OrderItemRepository;
import com.pfe.production.domain.orderitem.model.OrderItem;

import com.pfe.production.shared.printcloud.service.PrintCloudApiClient;
import com.pfe.production.shared.printcloud.dto.PrintCloudExportRequest;
import com.pfe.production.shared.printcloud.dto.PrintCloudFormPayload;
import com.pfe.production.shared.sequence.service.SequenceGeneratorService;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
public class FormService {

    private final FormRepository formRepository;
    private final SequenceGeneratorService sequenceGeneratorService;
    private final FormValidator formValidator;
    private final PrintCloudApiClient printCloudApiClient;
    private final OrderItemRepository orderItemRepository;

    public FormService(FormRepository formRepository, SequenceGeneratorService sequenceGeneratorService,
            FormValidator formValidator, PrintCloudApiClient printCloudApiClient, OrderItemRepository orderItemRepository) {
        this.formRepository = formRepository;
        this.sequenceGeneratorService = sequenceGeneratorService;
        this.formValidator = formValidator;
        this.printCloudApiClient = printCloudApiClient;
        this.orderItemRepository = orderItemRepository;
    }

    @Transactional
    public Form createForm(CreateFormRequest request) {
        Form form = new Form();
        form.setThumbnail(request.thumbnail());
        form.setRepetition(request.repetition());
        form.setSize(request.size());
        form.setCapacityTime(request.capacityTime());
        form.setSteps(request.steps());
        form.setOrderItemIds(request.orderItemIds());
        form.setConfigurationProperties(request.configurationProperties());
        form.setReprint(request.reprint());
        form.setState(Form.FormState.WAITING_FOR_MANUFACTURING);

        // Domain validation
        formValidator.validateForCreation(form);

        form.setFormNumber(sequenceGeneratorService.generateFormNumber());
        form.setCreatedAt(LocalDateTime.now());
        form.setUpdatedAt(LocalDateTime.now());

        if (form.getDeleted() == null) {
            form.setDeleted(false);
        }

        return formRepository.save(form);
    }

    public List<Form> getAllForms() {
        return formRepository.findAll().stream()
                .filter(f -> !Boolean.TRUE.equals(f.getDeleted()))
                .toList();
    }

    public Optional<Form> getFormById(String id) {
        return formRepository.findById(id)
                .filter(f -> !Boolean.TRUE.equals(f.getDeleted()));
    }

    public Optional<Form> getFormByNumber(String formNumber) {
        return formRepository.findByFormNumber(formNumber)
                .filter(f -> !Boolean.TRUE.equals(f.getDeleted()));
    }

    @Transactional
    public Form updateForm(String id, Form formDetails) {
        return formRepository.findById(id)
                .filter(f -> !Boolean.TRUE.equals(f.getDeleted()))
                .map(existingForm -> {
                    // Domain validation
                    formValidator.validateForUpdate(existingForm);

                    existingForm.setThumbnail(formDetails.getThumbnail());
                    existingForm.setRepetition(formDetails.getRepetition());
                    existingForm.setSize(formDetails.getSize());
                    existingForm.setState(formDetails.getState());
                    existingForm.setReprint(formDetails.getReprint());
                    existingForm.setCapacityTime(formDetails.getCapacityTime());
                    existingForm.setSteps(formDetails.getSteps());
                    existingForm.setOrderItemIds(formDetails.getOrderItemIds());
                    existingForm.setConfigurationProperties(formDetails.getConfigurationProperties());

                    existingForm.setUpdatedAt(LocalDateTime.now());

                    return formRepository.save(existingForm);
                })
                .orElseThrow(() -> new RuntimeException("Form not found or deleted with id: " + id));
    }

    @Transactional
    public void deleteForm(String id) {
        formRepository.findById(id).ifPresent(form -> {
            // Use domain behavior method
            form.markAsDeleted();
            formRepository.save(form);
        });
    }

    // ===== PrintCloud Export =====

    /**
     * Exports a form and its associated order items to the PrintCloud API.
     *
     * @param exportRequest   contains item positions, quantities, and layout data
     * @param formImage       the composite form image file
     * @param orderItemImages map of component_name → image file
     * @return the raw response from PrintCloud
     */
    public String exportToPrintCloud(PrintCloudExportRequest exportRequest,
            MultipartFile formImage,
            Map<String, MultipartFile> orderItemImages) {

        // 1. Load the form
        Form form = formRepository.findById(exportRequest.formId())
                .filter(f -> !Boolean.TRUE.equals(f.getDeleted()))
                .orElseThrow(() -> new RuntimeException(
                        "Form not found or deleted with id: " + exportRequest.formId()));

        // 2. Extract quality and border from form's configuration properties
        String formQuality = extractConfigValue(form.getConfigurationProperties(), "Quality");
        String formBorder = extractConfigValue(form.getConfigurationProperties(), "Border");

        // 3. Build the payload
        PrintCloudFormPayload payload = new PrintCloudFormPayload();

        // Form data
        PrintCloudFormPayload.FormData formData = new PrintCloudFormPayload.FormData();
        formData.setFormNumber(form.getFormNumber());

        PrintCloudFormPayload.SheetSize sheetSize = new PrintCloudFormPayload.SheetSize();
        if (form.getSize() != null) {
            sheetSize.setWidth(form.getSize().getWidth());
            sheetSize.setHeight(form.getSize().getHeight());
        }
        formData.setSheetSize(sheetSize);
        formData.setCopies(exportRequest.copies() != null ? exportRequest.copies() : 1);

        payload.setForm(formData);

        // Items
        List<PrintCloudFormPayload.ItemData> items = new ArrayList<>();
        if (exportRequest.items() != null) {
            for (PrintCloudExportRequest.ExportItem exportItem : exportRequest.items()) {
                PrintCloudFormPayload.ItemData itemData = new PrintCloudFormPayload.ItemData();

                // Use orderItemId as the component_name
                itemData.setComponentName(exportItem.orderItemId());

                // Dimensions
                PrintCloudFormPayload.Dimensions dims = new PrintCloudFormPayload.Dimensions();
                dims.setWidth(exportItem.width());
                dims.setHeight(exportItem.height());
                itemData.setDimensions(dims);

                // Position
                if (exportItem.positionX() != null || exportItem.positionY() != null) {
                    PrintCloudFormPayload.Position pos = new PrintCloudFormPayload.Position();
                    pos.setX(exportItem.positionX());
                    pos.setY(exportItem.positionY());
                    itemData.setPosition(pos);
                }

                itemData.setRepetition(exportItem.repetition() != null ? exportItem.repetition() : 1);
                itemData.setQuantity(exportItem.quantity());

                // Quality & Border: use item override, or fall back to form-level values
                itemData.setQuality(exportItem.quality() != null ? exportItem.quality() : formQuality);
                itemData.setBorder(exportItem.border() != null ? exportItem.border() : formBorder);

                // Transformation matrix
                itemData.setTransformationMatrix(exportItem.transformationMatrix());

                items.add(itemData);
            }
        }
        payload.setItems(items);

        // 4. Call PrintCloud API
        return printCloudApiClient.importForm(payload, formImage, orderItemImages);
    }

    /**
     * Extracts a configuration property value (code) by type from the form's
     * config.
     */
    private String extractConfigValue(List<Form.ConfigurationProperty> properties, String type) {
        if (properties == null)
            return null;
        return properties.stream()
                .filter(cp -> type.equalsIgnoreCase(cp.getType()))
                .findFirst()
                .map(Form.ConfigurationProperty::getCode)
                .orElse(null);
    }

    public FormResponse mapToResponse(Form form) {
        OrderItem orderItem = null;
        if (form.getOrderItemIds() != null && !form.getOrderItemIds().isEmpty()) {
            orderItem = orderItemRepository.findById(form.getOrderItemIds().get(0)).orElse(null);
        }
        return FormResponse.fromEntity(form, orderItem);
    }
}





