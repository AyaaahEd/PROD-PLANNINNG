package com.pfe.production.domain.error.controller;

import com.pfe.production.domain.error.model.ErrorEntry;
import com.pfe.production.domain.error.service.ErrorService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/errors")
public class ErrorController {

    private final ErrorService errorService;

    public ErrorController(ErrorService errorService) {
        this.errorService = errorService;
    }

    @GetMapping
    public List<ErrorEntry> getAllErrors() {
        return errorService.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<ErrorEntry> getErrorById(@PathVariable String id) {
        return errorService.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<ErrorEntry> createError(@RequestBody Map<String, String> payload) {
        try {
            ErrorEntry error = errorService.logError(
                    payload.getOrDefault("entityType", "UNKNOWN"),
                    payload.getOrDefault("entityId", "UNKNOWN"),
                    payload.get("errorCode"),
                    payload.get("errorMessage"),
                    payload.get("stackTrace"));
            return ResponseEntity.ok(error);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @PutMapping("/{id}/resolve")
    public ResponseEntity<ErrorEntry> resolveError(@PathVariable String id,
            @RequestParam String resolution,
            @RequestParam String resolvedBy) {
        return ResponseEntity.ok(errorService.resolveError(id, resolution, resolvedBy));
    }

    @PutMapping("/{id}/investigate")
    public ResponseEntity<ErrorEntry> investigateError(@PathVariable String id) {
        try {
            return ResponseEntity.ok(errorService.investigateError(id));
        } catch (IllegalArgumentException | IllegalStateException e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @PutMapping("/{id}/ignore")
    public ResponseEntity<ErrorEntry> ignoreError(@PathVariable String id,
            @RequestBody Map<String, String> payload) {
        try {
            return ResponseEntity.ok(errorService.ignoreError(id, payload.get("reason")));
        } catch (IllegalArgumentException | IllegalStateException e) {
            return ResponseEntity.badRequest().build();
        }
    }
}

