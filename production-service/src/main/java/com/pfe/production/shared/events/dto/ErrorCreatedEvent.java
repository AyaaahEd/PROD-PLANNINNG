package com.pfe.production.shared.events.dto;

import java.time.LocalDateTime;

public record ErrorCreatedEvent(String errorId, String errorCode, String errorMessage, LocalDateTime timestamp) {
}

