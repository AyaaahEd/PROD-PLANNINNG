package com.pfe.production.controller;

import com.pfe.production.domain.error.ErrorEntry;
import com.pfe.production.domain.error.ErrorService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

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

    @PutMapping("/{id}/resolve")
    public ResponseEntity<ErrorEntry> resolveError(@PathVariable String id,
            @RequestBody @jakarta.validation.Valid com.pfe.production.dto.ResolveErrorRequest request) {
        return ResponseEntity.ok(errorService.resolveError(id, request.resolution(), request.userId()));
    }
}
