package com.pfe.production.shared.events.dto;

import java.time.LocalDateTime;

public record MachineCreatedEvent(String machineId, String name, LocalDateTime timestamp) {
}

