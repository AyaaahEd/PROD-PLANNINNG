package com.pfe.production.domain.orderitem.controller;

import com.pfe.production.domain.orderitem.dto.CreateOrderItemRequest;
import com.pfe.production.domain.orderitem.dto.OrderItemResponse;
import com.pfe.production.domain.orderitem.model.OrderItem;
import com.pfe.production.domain.orderitem.service.OrderItemService;
import com.pfe.production.domain.orderitem.service.ReprintService;

import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/production/order-items")
public class OrderItemController {

    private final OrderItemService orderItemService;
    private final ReprintService reprintService;

    public OrderItemController(OrderItemService orderItemService, ReprintService reprintService) {
        this.orderItemService = orderItemService;
        this.reprintService = reprintService;
    }

    @PostMapping
    public ResponseEntity<OrderItemResponse> createOrderItem(@Valid @RequestBody CreateOrderItemRequest request) {
        try {
            OrderItem item = orderItemService.createOrderItem(request);
            return ResponseEntity.ok(OrderItemResponse.fromEntity(item));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @PutMapping("/{id}/state")
    public ResponseEntity<OrderItemResponse> updateState(@PathVariable String id,
            @RequestBody Map<String, String> payload) {
        try {
            String stateStr = payload.get("state");
            OrderItem.OrderItemState newState = OrderItem.OrderItemState.valueOf(stateStr);
            return ResponseEntity.ok(OrderItemResponse.fromEntity(orderItemService.updateState(id, newState)));
        } catch (IllegalArgumentException | NullPointerException e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @PostMapping("/{id}/reprint")
    public ResponseEntity<OrderItemResponse> requestReprint(@PathVariable String id,
            @RequestBody Map<String, String> payload) {
        try {
            String reason = payload.get("reason");
            return ResponseEntity.ok(OrderItemResponse.fromEntity(orderItemService.requestReprint(id, reason)));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<OrderItemResponse> getOrderItemById(@PathVariable String id) {
        return orderItemService.getOrderItemById(id)
                .map(OrderItemResponse::fromEntity)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/item/{itemId}")
    public ResponseEntity<OrderItemResponse> getOrderItemByItemId(@PathVariable String itemId) {
        return orderItemService.getOrderItemByItemId(itemId)
                .map(OrderItemResponse::fromEntity)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping
    public ResponseEntity<java.util.List<OrderItemResponse>> getAllOrderItems() {
        java.util.List<OrderItemResponse> items = orderItemService.findAll().stream()
                .map(OrderItemResponse::fromEntity)
                .toList();
        return ResponseEntity.ok(items);
    }

    @GetMapping("/overview")
    public ResponseEntity<java.util.List<OrderItemResponse>> getOrderItemsOverview() {
        // Overview returns same data for now; can be enriched with per-step quantities
        java.util.List<OrderItemResponse> items = orderItemService.findAll().stream()
                .map(OrderItemResponse::fromEntity)
                .toList();
        return ResponseEntity.ok(items);
    }

    @PostMapping("/{id}/close")
    public ResponseEntity<OrderItemResponse> closeOrderItem(@PathVariable String id) {
        try {
            return ResponseEntity.ok(OrderItemResponse.fromEntity(orderItemService.closeOrderItem(id)));
        } catch (IllegalArgumentException | IllegalStateException e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @PostMapping("/{id}/publish-status")
    public ResponseEntity<Void> publishStatus(@PathVariable String id) {
        // Placeholder for external status publishing (to Order Service)
        orderItemService.getOrderItemById(id)
                .orElseThrow(() -> new IllegalArgumentException("OrderItem not found: " + id));
        return ResponseEntity.accepted().build();
    }

    // ===== Reprint Endpoints (Section 15) =====

    @PostMapping("/{id}/reprint/request")
    public ResponseEntity<OrderItemResponse> requestReprintV2(@PathVariable String id,
            @RequestBody Map<String, String> payload) {
        try {
            String reason = payload.getOrDefault("reason", "Quality issue");
            return ResponseEntity.ok(OrderItemResponse.fromEntity(reprintService.requestReprint(id, reason)));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @PostMapping("/{id}/reprint/push")
    public ResponseEntity<OrderItemResponse> pushReprint(@PathVariable String id) {
        try {
            return ResponseEntity.ok(OrderItemResponse.fromEntity(reprintService.pushReprint(id)));
        } catch (IllegalArgumentException | IllegalStateException e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @PostMapping("/{id}/reprint/process")
    public ResponseEntity<OrderItemResponse> processReprint(@PathVariable String id,
            @RequestBody Map<String, String> payload) {
        try {
            String newFormId = payload.get("newFormId");
            return ResponseEntity.ok(OrderItemResponse.fromEntity(reprintService.processReprint(id, newFormId)));
        } catch (IllegalArgumentException | IllegalStateException e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @PostMapping("/{id}/reprint/ignore")
    public ResponseEntity<OrderItemResponse> ignoreReprint(@PathVariable String id) {
        try {
            return ResponseEntity.ok(OrderItemResponse.fromEntity(reprintService.ignoreReprint(id)));
        } catch (IllegalArgumentException | IllegalStateException e) {
            return ResponseEntity.badRequest().build();
        }
    }
}

