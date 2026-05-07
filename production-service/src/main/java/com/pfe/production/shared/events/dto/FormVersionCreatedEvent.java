package com.pfe.production.shared.events.dto;

import java.time.LocalDateTime;

public record FormVersionCreatedEvent(String formVersionId, String formId, int versionNumber, LocalDateTime timestamp) {
}

