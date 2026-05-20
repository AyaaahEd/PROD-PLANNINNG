package com.pfe.production.domain.rollsout.dto;

import com.pfe.production.domain.rollsout.model.RollsOut;

import java.time.LocalDateTime;
import java.util.List;

public record RollsOutResponse(
        String id,
        String rollsOutNumber,
        String barcode,
        String status,
        String formVersionId,
        String formNumber,
        RollsOut.RollsOutState state,
        List<String> formIds,
        List<RollsOut.RollsOutStep> steps,
        List<RollsOut.RollsOutSection> sections,
        String pdfPath,
        String pdfUrl,
        String createdBy,
        LocalDateTime createdAt,
        LocalDateTime updatedAt) {
    public static RollsOutResponse fromEntity(RollsOut roll) {
        return new RollsOutResponse(
                roll.getId(),
                roll.getRollsOutNumber(),
                roll.getBarcode(),
                roll.getStatus(),
                roll.getFormVersionId(),
                roll.getFormNumber(),
                roll.getState(),
                roll.getFormIds(),
                roll.getSteps(),
                roll.getSections(),
                roll.getPdfPath(),
                roll.getPdfUrl(),
                roll.getCreatedBy(),
                roll.getCreatedAt(),
                roll.getUpdatedAt());
    }
}

