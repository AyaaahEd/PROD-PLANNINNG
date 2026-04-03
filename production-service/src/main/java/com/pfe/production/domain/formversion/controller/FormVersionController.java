package com.pfe.production.domain.formversion.controller;

import com.pfe.production.domain.formversion.dto.BulkCreateFormVersionRequest;
import com.pfe.production.domain.formversion.dto.BulkFormVersionResult;
import com.pfe.production.domain.formversion.dto.CreateFormVersionRequest;
import com.pfe.production.domain.formversion.dto.FormVersionResponse;
import com.pfe.production.domain.formversion.model.FormVersion;
import com.pfe.production.domain.formversion.service.FormVersionService;

import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/production/form-versions")
public class FormVersionController {

    private final FormVersionService formVersionService;

    public FormVersionController(FormVersionService formVersionService) {
        this.formVersionService = formVersionService;
    }

    @PostMapping
    public ResponseEntity<FormVersionResponse> createVersion(@Valid @RequestBody CreateFormVersionRequest request) {
        try {
            FormVersion version = formVersionService.createVersion(request);
            return ResponseEntity.ok(FormVersionResponse.fromEntity(version));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @GetMapping
    public ResponseEntity<List<FormVersionResponse>> getAllVersions() {
        List<FormVersionResponse> versions = formVersionService.getAllVersions().stream()
                .map(FormVersionResponse::fromEntity)
                .collect(Collectors.toList());
        return ResponseEntity.ok(versions);
    }

    @PostMapping("/bulk")
    public ResponseEntity<BulkFormVersionResult> bulkCreate(@Valid @RequestBody BulkCreateFormVersionRequest request) {
        BulkFormVersionResult result = formVersionService.bulkCreateVersions(request);
        return ResponseEntity.ok(result);
    }

    @GetMapping("/form/{formId}")
    public ResponseEntity<List<FormVersionResponse>> getVersionsByFormId(@PathVariable String formId) {
        List<FormVersionResponse> versions = formVersionService.getVersionsByFormId(formId).stream()
                .map(FormVersionResponse::fromEntity)
                .collect(Collectors.toList());
        return ResponseEntity.ok(versions);
    }

    @GetMapping("/{id}")
    public ResponseEntity<FormVersionResponse> getVersionById(@PathVariable String id) {
        return formVersionService.getVersionById(id)
                .map(FormVersionResponse::fromEntity)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/{id}/transition")
    public ResponseEntity<Void> transitionToProduction(@PathVariable String id) {
        try {
            formVersionService.transitionToProduction(id);
            return ResponseEntity.ok().build();
        } catch (IllegalArgumentException | IllegalStateException e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<FormVersionResponse> updateStatus(@PathVariable String id,
            @RequestBody java.util.Map<String, String> payload) {
        try {
            String stateStr = payload.get("state");
            FormVersion.FormVersionState newState = FormVersion.FormVersionState.valueOf(stateStr);
            FormVersion updated = formVersionService.updateState(id, newState);
            return ResponseEntity.ok(FormVersionResponse.fromEntity(updated));
        } catch (IllegalArgumentException | IllegalStateException e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteVersion(@PathVariable String id) {
        try {
            formVersionService.deleteVersion(id);
            return ResponseEntity.noContent().build();
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        }
    }
}

