package com.pfe.production.domain.orderitem.dto;

import com.pfe.production.domain.orderitem.model.OrderItem;
import jakarta.validation.constraints.NotEmpty;

import java.time.LocalDateTime;
import java.util.List;

public record CreateOrderItemRequest(
                @NotEmpty(message = "Item ID is required") String itemId,

                @NotEmpty(message = "Order Number is required") String orderNumber,

                OrderItem.FileMeta thumbnail,

                LocalDateTime promiseAvailableDate,

                List<OrderItem.ConfigurationProperty> configurationProperties) {
}
