package com.pfe.production.domain.form.controller;

import com.pfe.production.domain.form.dto.CreateFormRequest;
import com.pfe.production.domain.form.dto.FormResponse;
import com.pfe.production.domain.form.model.Form;
import com.pfe.production.domain.form.service.FormService;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.pfe.production.shared.printcloud.dto.PrintCloudExportRequest;

import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/production/forms")
public class FormController {

    private static final Logger log = LoggerFactory.getLogger(FormController.class);

    private final FormService formService;
    private final ObjectMapper objectMapper;

    public FormController(FormService formService, ObjectMapper objectMapper) {
        this.formService = formService;
        this.objectMapper = objectMapper;
    }

    @PostMapping
    public ResponseEntity<FormResponse> createForm(@Valid @RequestBody CreateFormRequest request) {
        Form createdForm = formService.createForm(request);
        return ResponseEntity.ok(formService.mapToResponse(createdForm));
    }

    @GetMapping
    public ResponseEntity<List<FormResponse>> getAllForms() {
        List<FormResponse> forms = formService.getAllForms().stream()
                .map(formService::mapToResponse)
                .collect(Collectors.toList());
        return ResponseEntity.ok(forms);
    }

    @GetMapping("/{id}")
    public ResponseEntity<FormResponse> getFormById(@PathVariable String id) {
        return formService.getFormById(id)
                .map(formService::mapToResponse)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/number/{formNumber}")
    public ResponseEntity<FormResponse> getFormByNumber(@PathVariable String formNumber) {
        return formService.getFormByNumber(formNumber)
                .map(formService::mapToResponse)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/{id}")
    public ResponseEntity<FormResponse> updateForm(@PathVariable String id, @RequestBody Form form) {
        try {
            // Note: Ideally Update should also use a DTO (UpdateFormRequest)
            return ResponseEntity.ok(formService.mapToResponse(formService.updateForm(id, form)));
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteForm(@PathVariable String id) {
        formService.deleteForm(id);
        return ResponseEntity.noContent().build();
    }

    /**
     * Exports a form to the PrintCloud API via multipart/form-data.
     *
     * @param id                the form ID
     * @param exportRequestJson JSON string of {@link PrintCloudExportRequest}
     * @param formImage         the composite form image
     * @param orderItemImages   per-item images keyed by component_name
     * @return the raw response from PrintCloud
     */
    @PostMapping(value = "/{id}/export-printcloud", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<String> exportToPrintCloud(
            @PathVariable String id,
            @RequestPart("exportRequest") String exportRequestJson,
            @RequestPart(value = "formImage", required = false) MultipartFile formImage,
            @RequestPart(value = "orderItemImages", required = false) List<MultipartFile> orderItemImageFiles) {

        PrintCloudExportRequest exportRequest;
        try {
            exportRequest = objectMapper.readValue(exportRequestJson, PrintCloudExportRequest.class);
        } catch (JsonProcessingException e) {
            log.error("Failed to parse exportRequest JSON", e);
            return ResponseEntity.badRequest().body("Invalid exportRequest JSON: " + e.getMessage());
        }

        // Override formId from path variable
        PrintCloudExportRequest requestWithId = new PrintCloudExportRequest(
                id,
                exportRequest.copies(),
                exportRequest.items());

        // Build the order item images map from the uploaded files
        // Each file's original filename is used as the component_name key
        Map<String, MultipartFile> orderItemImages = new HashMap<>();
        if (orderItemImageFiles != null) {
            for (MultipartFile file : orderItemImageFiles) {
                if (file.getOriginalFilename() != null) {
                    // Strip file extension to get component_name
                    String name = file.getOriginalFilename();
                    int dotIdx = name.lastIndexOf('.');
                    String componentName = dotIdx > 0 ? name.substring(0, dotIdx) : name;
                    orderItemImages.put(componentName, file);
                }
            }
        }

        try {
            String response = formService.exportToPrintCloud(requestWithId, formImage, orderItemImages);
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            log.error("PrintCloud export failed for form {}", id, e);
            return ResponseEntity.internalServerError()
                    .body("Export failed: " + e.getMessage());
        }
    }
}


