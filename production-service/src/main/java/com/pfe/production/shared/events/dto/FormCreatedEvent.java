package com.pfe.production.shared.events.dto;

import java.time.LocalDateTime;

/**
 * Domain events for the production event store (Section 10).
 * Published via Axon Framework for event-driven processing.
 */

// ===== Form Events =====

public record FormCreatedEvent(String formId, String formNumber, LocalDateTime timestamp) {
}

