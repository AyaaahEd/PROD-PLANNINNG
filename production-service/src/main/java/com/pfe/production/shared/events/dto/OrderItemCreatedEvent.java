package com.pfe.production.shared.events.dto;

import java.time.LocalDateTime;

public record OrderItemCreatedEvent(String orderItemId, String itemId, LocalDateTime timestamp) {
}

