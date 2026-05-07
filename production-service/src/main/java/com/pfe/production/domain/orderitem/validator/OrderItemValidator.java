package com.pfe.production.domain.orderitem.validator;

import com.pfe.production.domain.orderitem.model.OrderItem;

import com.pfe.production.domain.orderitem.model.OrderItem.OrderItemState;
import com.pfe.production.shared.exception.model.BusinessException;
import org.springframework.stereotype.Component;

@Component
public class OrderItemValidator {

    /**
     * Validates an order item can be closed (must be DONE).
     */
    public void validateCanClose(OrderItem item) {
        if (item.getState() != OrderItemState.DONE) {
            throw new BusinessException(
                    "Order item must be DONE to close. Current state: " + item.getState());
        }
        if (Boolean.TRUE.equals(item.getClosed())) {
            throw new BusinessException("Order item is already closed");
        }
    }

    /**
     * Closed order items are read-only.
     */
    public void validateNotClosed(OrderItem item) {
        if (Boolean.TRUE.equals(item.getClosed())) {
            throw new BusinessException("Cannot modify a closed order item: " + item.getItemId());
        }
    }

    /**
     * Validates order item is not deleted.
     */
    public void validateNotDeleted(OrderItem item) {
        if (Boolean.TRUE.equals(item.getDeleted())) {
            throw new BusinessException("Cannot modify a deleted order item: " + item.getItemId());
        }
    }

    /**
     * Validates a state transition is allowed.
     * WAITING_FOR_MANUFACTURING → IN_PROGRESS → DONE
     */
    public void validateStateTransition(OrderItemState from, OrderItemState to) {
        boolean valid = switch (from) {
            case WAITING_FOR_MANUFACTURING -> to == OrderItemState.PLANNED || to == OrderItemState.IN_PROGRESS;
            case PLANNED -> to == OrderItemState.IN_PROGRESS;
            case IN_PROGRESS -> to == OrderItemState.DONE;
            case DONE -> false; // Terminal state, closing uses the 'closed' flag
        };

        if (!valid) {
            throw new BusinessException(
                    "Invalid order item state transition: " + from + " → " + to);
        }
    }
}



