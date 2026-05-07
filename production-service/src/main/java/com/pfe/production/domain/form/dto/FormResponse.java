package com.pfe.production.domain.form.dto;

import com.pfe.production.domain.form.model.Form;

import java.time.LocalDateTime;
import java.util.List;

public record FormResponse(
        String id,
        String formNumber,
        Form.FileMeta thumbnail,
        Integer repetition,
        Form.Size size,
        Form.FormState state,
        Boolean reprint,
        Form.CapacityTime capacityTime,
        List<Form.Step> steps,
        List<String> orderItemIds,
        List<Form.ConfigurationProperty> configurationProperties,
        Boolean deleted,
        String createdBy,
        LocalDateTime createdAt,
        LocalDateTime updatedAt,
        String orderNumber,
        String customerName,
        LocalDateTime dateNeeded,
        LocalDateTime deliveryDate,
        String quality,
        String dimensions) {
    public static FormResponse fromEntity(Form form, com.pfe.production.domain.orderitem.model.OrderItem orderItem) {
        return new FormResponse(
                form.getId(),
                form.getFormNumber(),
                form.getThumbnail(),
                form.getRepetition(),
                form.getSize(),
                form.getState(),
                form.getReprint(),
                form.getCapacityTime(),
                form.getSteps(),
                form.getOrderItemIds(),
                form.getConfigurationProperties(),
                form.getDeleted(),
                form.getCreatedBy(),
                form.getCreatedAt(),
                form.getUpdatedAt(),
                orderItem != null ? orderItem.getOrderNumber() : null,
                orderItem != null && orderItem.getCustomer() != null ? orderItem.getCustomer().getCustomerName() : null,
                orderItem != null ? orderItem.getPromiseAvailableDate() : null,
                orderItem != null ? orderItem.getPromiseAvailableDate() : null,
                form.getQuality(),
                form.getSize() != null ? form.getSize().getWidth() + "x" + form.getSize().getHeight() : null);
    }
}

