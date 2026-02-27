package com.pfe.production.shared.events;

import java.time.LocalDateTime;

public record ErrorCreatedEvent(String errorId, String errorCode, String errorMessage, LocalDateTime timestamp) {
}
