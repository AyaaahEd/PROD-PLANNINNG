package com.pfe.production.shared.events;

import java.time.LocalDateTime;

public record JobCreatedEvent(String jobId, String formVersionId, String orderItemId, LocalDateTime timestamp) {
}
