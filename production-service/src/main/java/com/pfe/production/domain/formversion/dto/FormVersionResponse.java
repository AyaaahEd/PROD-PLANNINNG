package com.pfe.production.domain.formversion.dto;

import com.pfe.production.domain.formversion.model.FormVersion;

import java.time.LocalDateTime;
import java.util.List;

public record FormVersionResponse(
        String id,
        String formId,
        String formNumber,
        Integer versionNumber,
        FormVersion.FormVersionState state,
        FormVersion.Planning planning,
        List<String> rollsOutIds,
        String quality,
        Boolean hasBorder,
        Boolean deleted,
        String createdBy,
        LocalDateTime createdAt,
        LocalDateTime updatedAt,
        // Added production metadata
        String orderNumber,
        String customerName,
        LocalDateTime dateNeeded,
        LocalDateTime deliveryDate,
        String dimensions,
        String rollsSize,
        Integer repetition,
        String thumbnailUrl,
        Boolean reprint) {
    public static FormVersionResponse fromEntity(FormVersion version) {
        return fromEntity(version, null, null);
    }

    public static FormVersionResponse fromEntity(FormVersion version, com.pfe.production.domain.form.model.Form parentForm, com.pfe.production.domain.orderitem.model.OrderItem orderItem) {
        return new FormVersionResponse(
                version.getId(),
                version.getFormId(),
                version.getFormNumber(),
                version.getVersionNumber(),
                version.getState(),
                version.getPlanning(),
                version.getRollsOutIds(),
                version.getQuality() != null ? version.getQuality() : (parentForm != null ? parentForm.getQuality() : null),
                version.getHasBorder(),
                version.getDeleted(),
                version.getCreatedBy(),
                version.getCreatedAt(),
                version.getUpdatedAt(),
                orderItem != null ? orderItem.getOrderNumber() : null,
                orderItem != null ? orderItem.getCustomerName() : null,
                orderItem != null ? orderItem.getPromiseAvailableDate() : null,
                orderItem != null ? orderItem.getPromiseAvailableDate() : null, // Using promise date for delivery as fallback
                parentForm != null ? (parentForm.getSize() != null ? parentForm.getSize().getWidth() + " x " + parentForm.getSize().getHeight() : null) : null,
                parentForm != null ? parentForm.getRollsSize() : null,
                parentForm != null ? parentForm.getRepetition() : null,
                parentForm != null && parentForm.getThumbnail() != null ? parentForm.getThumbnail().getUrl() : null,
                parentForm != null ? parentForm.getReprint() : null
        );
    }
}
