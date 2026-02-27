package com.pfe.production.shared.events;

import java.time.LocalDateTime;

public record RollsOutCreatedEvent(String rollsOutId, String rollsOutNumber, String formVersionId,
        LocalDateTime timestamp) {
}
