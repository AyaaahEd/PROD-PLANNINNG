package com.pfe.production.domain.orderitem.service;

import com.pfe.production.domain.orderitem.model.OrderItem;
import com.pfe.production.domain.orderitem.repository.OrderItemRepository;

import com.pfe.production.domain.audit.service.AuditLogService;
import com.pfe.production.shared.orderservice.service.OrderServiceClient;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

/**
 * Manages the reprint lifecycle as defined in Section 15.
 *
 * <pre>
 * Path A (via Metaboard):
 *   Request → NEW → Metaboard creates layout → PROCESSED
 *
 * Path B (via API):
 *   Request → NEW → Push → WAITING_FOR_METABOARD → Metaboard creates layout → PROCESSED
 *
 * At any point: → IGNORED (reprint cancelled)
 * </pre>
 */
@Service
public class ReprintService {

    private static final Logger log = LoggerFactory.getLogger(ReprintService.class);

    private final OrderItemRepository orderItemRepository;
    private final AuditLogService auditLogService;
    private final OrderServiceClient orderServiceClient;

    public ReprintService(OrderItemRepository orderItemRepository,
            AuditLogService auditLogService,
            OrderServiceClient orderServiceClient) {
        this.orderItemRepository = orderItemRepository;
        this.auditLogService = auditLogService;
        this.orderServiceClient = orderServiceClient;
    }

    /**
     * Requests a reprint for an order item.
     * Sets reprintStatus = NEW and records the reason.
     *
     * @param orderItemId the order item to reprint
     * @param reason      why the reprint is needed
     * @return the updated OrderItem
     */
    @Transactional
    public OrderItem requestReprint(String orderItemId, String reason) {
        OrderItem item = findActiveOrderItem(orderItemId);

        item.setReprint(true);

        // Update ReprintState tracking
        OrderItem.ReprintState state = item.getReprintState();
        if (state == null) {
            state = new OrderItem.ReprintState();
        }
        state.setRequested(true);
        state.setRequestedAt(LocalDateTime.now());
        state.setReason(reason);
        item.setReprintState(state);

        // Update ReprintStatus enum
        item.setReprintStatus(OrderItem.ReprintStatus.NEW);
        item.setUpdatedAt(LocalDateTime.now());

        OrderItem saved = orderItemRepository.save(item);

        auditLogService.log(orderItemId, "ORDER_ITEM", "REPRINT_REQUESTED",
                "Reprint requested: " + reason, "system");
        log.info("Reprint requested for OrderItem {}: {}", orderItemId, reason);

        return saved;
    }

    /**
     * Pushes a reprint request to the Order Service (Path B).
     * Transitions reprintStatus from NEW → WAITING_FOR_METABOARD.
     *
     * @param orderItemId the order item whose reprint to push
     * @return the updated OrderItem
     */
    @Transactional
    public OrderItem pushReprint(String orderItemId) {
        OrderItem item = findActiveOrderItem(orderItemId);

        if (item.getReprintStatus() != OrderItem.ReprintStatus.NEW) {
            throw new IllegalStateException(
                    "Cannot push reprint: current status is " + item.getReprintStatus()
                            + ", expected NEW");
        }

        // Push to Order Service (which forwards to Metaboard)
        String reason = item.getReprintState() != null ? item.getReprintState().getReason() : "Reprint";
        try {
            orderServiceClient.pushReprint(orderItemId, reason);
        } catch (Exception e) {
            log.error("Failed to push reprint to Order Service for {}: {}", orderItemId, e.getMessage());
            throw new RuntimeException("Failed to push reprint to external service", e);
        }

        // Update state
        item.setReprintStatus(OrderItem.ReprintStatus.WAITING_FOR_METABOARD);
        if (item.getReprintState() != null) {
            item.getReprintState().setPushed(true);
        }
        item.setUpdatedAt(LocalDateTime.now());

        OrderItem saved = orderItemRepository.save(item);

        auditLogService.log(orderItemId, "ORDER_ITEM", "REPRINT_PUSHED",
                "Reprint pushed to Order Service", "system");
        log.info("Reprint pushed for OrderItem {}", orderItemId);

        return saved;
    }

    /**
     * Processes a reprint — marks it as complete with the new form attached.
     * Called when Metaboard sends back the new layout (Path A step 5, or Path B
     * completion).
     *
     * @param orderItemId the order item whose reprint is complete
     * @param newFormId   the new Form created for the reprint
     * @return the updated OrderItem
     */
    @Transactional
    public OrderItem processReprint(String orderItemId, String newFormId) {
        OrderItem item = findActiveOrderItem(orderItemId);

        if (item.getReprintStatus() != OrderItem.ReprintStatus.NEW
                && item.getReprintStatus() != OrderItem.ReprintStatus.WAITING_FOR_METABOARD) {
            throw new IllegalStateException(
                    "Cannot process reprint: current status is " + item.getReprintStatus());
        }

        // Attach new form to the order item
        if (item.getFormIds() != null && newFormId != null) {
            item.getFormIds().add(newFormId);
        }

        item.setReprintStatus(OrderItem.ReprintStatus.PROCESSED);
        item.setUpdatedAt(LocalDateTime.now());

        OrderItem saved = orderItemRepository.save(item);

        auditLogService.log(orderItemId, "ORDER_ITEM", "REPRINT_PROCESSED",
                "Reprint processed, new form: " + newFormId, "system");
        log.info("Reprint processed for OrderItem {}, new form: {}", orderItemId, newFormId);

        return saved;
    }

    /**
     * Ignores/cancels a reprint request.
     *
     * @param orderItemId the order item whose reprint to ignore
     * @return the updated OrderItem
     */
    @Transactional
    public OrderItem ignoreReprint(String orderItemId) {
        OrderItem item = findActiveOrderItem(orderItemId);

        item.setReprintStatus(OrderItem.ReprintStatus.IGNORED);
        item.setUpdatedAt(LocalDateTime.now());

        OrderItem saved = orderItemRepository.save(item);

        auditLogService.log(orderItemId, "ORDER_ITEM", "REPRINT_IGNORED",
                "Reprint ignored/cancelled", "system");
        log.info("Reprint ignored for OrderItem {}", orderItemId);

        return saved;
    }

    private OrderItem findActiveOrderItem(String id) {
        return orderItemRepository.findById(id)
                .filter(i -> !Boolean.TRUE.equals(i.getDeleted()))
                .orElseThrow(() -> new IllegalArgumentException("OrderItem not found: " + id));
    }
}



