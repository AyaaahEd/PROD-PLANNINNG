package com.pfe.production.shared.events;

import java.time.LocalDateTime;

public record JobPaletteCreatedEvent(String paletteId, String paletteNumber, LocalDateTime timestamp) {
}
