package com.pfe.production.shared.events;

import java.time.LocalDateTime;

public record OrderItemCreatedEvent(String orderItemId, String itemId, LocalDateTime timestamp) {
}
