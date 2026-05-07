package com.pfe.production.shared.printcloud.dto;

import java.util.List;

/**
 * Request DTO for exporting a form to PrintCloud.
 * Contains item-level details that don't exist in the internal model
 * (position, quantity, transformation matrix, etc.).
 */
public record PrintCloudExportRequest(
        String formId,
        Integer copies,
        List<ExportItem> items) {

    public record ExportItem(
            String orderItemId,
            Double positionX,
            Double positionY,
            Double width,
            Double height,
            Integer quantity,
            Integer repetition,
            String quality,
            String border,
            List<Double> transformationMatrix) {
    }
}

