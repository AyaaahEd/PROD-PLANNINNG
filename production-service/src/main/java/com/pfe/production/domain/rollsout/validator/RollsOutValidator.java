package com.pfe.production.domain.rollsout.validator;

import com.pfe.production.domain.rollsout.model.RollsOut;

import com.pfe.production.domain.rollsout.model.RollsOut.RollsOutState;
import com.pfe.production.shared.exception.model.BusinessException;
import org.springframework.stereotype.Component;

/**
 * Domain validator for RollsOut aggregate.
 * Encapsulates business rules for finished output rolls.
 */
@Component
public class RollsOutValidator {

    /**
     * Validates that a rolls-out number is not null or blank.
     */
    public void validateRollsOutNumber(String rollsOutNumber) {
        if (rollsOutNumber == null || rollsOutNumber.isBlank()) {
            throw new BusinessException("RollsOut number cannot be null or blank");
        }
    }

    /**
     * Validates that a form version ID is provided.
     */
    public void validateFormVersionId(String formVersionId) {
        if (formVersionId == null || formVersionId.isBlank()) {
            throw new BusinessException("Form Version ID is required for RollsOut");
        }
    }

    /**
     * Validates a state transition is valid.
     * Allowed transitions:
     * PENDING → PRINTING
     * PRINTING → FINISHED | ERROR
     * ERROR → PRINTING (retry)
     */
    public void validateStateTransition(RollsOutState currentState, RollsOutState newState) {
        boolean valid = switch (currentState) {
            case PENDING -> newState == RollsOutState.PRINTING;
            case PRINTING -> newState == RollsOutState.FINISHED || newState == RollsOutState.ERROR;
            case ERROR -> newState == RollsOutState.PRINTING; // Allow retry
            case FINISHED -> false; // Terminal state
        };

        if (!valid) {
            throw new BusinessException(
                    "Invalid state transition for RollsOut: " + currentState + " → " + newState);
        }
    }

    /**
     * Validates that a rolls-out entry is not deleted.
     */
    public void validateNotDeleted(RollsOut rollsOut) {
        if (Boolean.TRUE.equals(rollsOut.getDeleted())) {
            throw new BusinessException("Cannot modify a deleted RollsOut: " + rollsOut.getRollsOutNumber());
        }
    }

    /**
     * Validates that a rolls-out entry can be deleted (not FINISHED).
     */
    public void validateCanDelete(RollsOut rollsOut) {
        if (rollsOut.getState() == RollsOutState.FINISHED) {
            throw new BusinessException(
                    "Cannot delete a finished RollsOut: " + rollsOut.getRollsOutNumber());
        }
    }
}



