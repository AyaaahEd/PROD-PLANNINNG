package com.pfe.production.shared.events;

import java.time.LocalDateTime;

public record RollInCreatedEvent(String rollInId, String rollNumber, LocalDateTime timestamp) {
}
