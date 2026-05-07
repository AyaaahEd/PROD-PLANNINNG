package com.pfe.production.shared.events.dto;

import java.time.LocalDateTime;

/**
 * Generic state change event applicable to any domain entity.
 * Used for tracking all state transitions across the event store.
 */
public record EntityStateChangedEvent(
        String entityId,
        String entityType, // "FORM", "FORM_VERSION", "JOB", "JOB_PALETTE", "ORDER_ITEM", etc.
        String previousState,
        String newState,
        String changedBy,
        LocalDateTime timestamp) {
}

