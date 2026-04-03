package com.pfe.production.domain.palette.controller;

import com.pfe.production.domain.palette.dto.CreatePaletteRequest;
import com.pfe.production.domain.palette.dto.PaletteResponse;
import com.pfe.production.domain.palette.model.JobPalette;
import com.pfe.production.domain.palette.service.JobPaletteService;

import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/production/palettes")
public class JobPaletteController {

    private final JobPaletteService jobPaletteService;

    public JobPaletteController(JobPaletteService jobPaletteService) {
        this.jobPaletteService = jobPaletteService;
    }

    @PostMapping
    public ResponseEntity<PaletteResponse> createPalette(@Valid @RequestBody CreatePaletteRequest request) {
        try {
            JobPalette palette = jobPaletteService.createPalette(request);
            return ResponseEntity.ok(PaletteResponse.fromEntity(palette));
        } catch (IllegalArgumentException | IllegalStateException e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @PutMapping("/{id}/validate")
    public ResponseEntity<PaletteResponse> validatePalette(@PathVariable String id) {
        try {
            return ResponseEntity.ok(PaletteResponse.fromEntity(jobPaletteService.validatePalette(id)));
        } catch (IllegalArgumentException | IllegalStateException e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @PutMapping("/{id}/print")
    public ResponseEntity<PaletteResponse> printPalette(@PathVariable String id) {
        try {
            return ResponseEntity.ok(PaletteResponse.fromEntity(jobPaletteService.generatePdf(id)));
        } catch (IllegalArgumentException | IllegalStateException e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @PutMapping("/{id}/complete")
    public ResponseEntity<PaletteResponse> completePalette(@PathVariable String id) {
        try {
            return ResponseEntity.ok(PaletteResponse.fromEntity(jobPaletteService.completePalette(id)));
        } catch (IllegalArgumentException | IllegalStateException e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<PaletteResponse> getPaletteById(@PathVariable String id) {
        return jobPaletteService.getPaletteById(id)
                .map(PaletteResponse::fromEntity)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping
    public ResponseEntity<List<PaletteResponse>> getAllPalettes() {
        List<PaletteResponse> palettes = jobPaletteService.findAll().stream()
                .map(PaletteResponse::fromEntity)
                .toList();
        return ResponseEntity.ok(palettes);
    }

    @PutMapping("/{id}/state")
    public ResponseEntity<PaletteResponse> updateState(@PathVariable String id,
            @RequestBody Map<String, String> payload) {
        try {
            String stateStr = payload.get("state");
            JobPalette.PaletteState newState = JobPalette.PaletteState.valueOf(stateStr);
            return ResponseEntity.ok(PaletteResponse.fromEntity(
                    jobPaletteService.updateState(id, newState)));
        } catch (IllegalArgumentException | IllegalStateException e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletePalette(@PathVariable String id) {
        try {
            jobPaletteService.deletePalette(id);
            return ResponseEntity.noContent().build();
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        }
    }
}

