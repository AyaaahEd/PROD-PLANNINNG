package com.pfe.production.domain.formversion.validator;

import com.pfe.production.domain.formversion.model.FormVersion;

import com.pfe.production.domain.formversion.model.FormVersion.FormVersionState;
import com.pfe.production.shared.exception.model.BusinessException;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;

/**
 * Domain validator for FormVersion aggregate.
 * Encapsulates business rules from Section 12.2 of the DDD spec.
 */
@Component
public class FormVersionValidator {

    /**
     * Validates planning dates.
     */
    public void validatePlanning(LocalDateTime startDate, LocalDateTime endDate) {
        if (startDate != null && startDate.isBefore(LocalDateTime.now())) {
            throw new BusinessException("Planning start date must be in the future, got: " + startDate);
        }
        if (startDate != null && endDate != null && !endDate.isAfter(startDate)) {
            throw new BusinessException(
                    "Planning end date must be after start date. Start: " + startDate + ", End: " + endDate);
        }
    }

    /**
     * Validates a state transition is allowed.
     * WAITING_FOR_MANUFACTURING → IN_PROGRESS → DONE
     */
    public void validateStateTransition(FormVersionState from, FormVersionState to) {
        if (from == to)
            return;

        boolean valid = switch (from) {
            case WAITING_FOR_MANUFACTURING -> to == FormVersionState.PLANNED || to == FormVersionState.IN_PROGRESS;
            case PLANNED -> to == FormVersionState.IN_PROGRESS;
            case IN_PROGRESS -> to == FormVersionState.DONE;
            case DONE -> false;
        };

        if (!valid) {
            throw new BusinessException(
                    "Invalid state transition for FormVersion: " + from + " → " + to);
        }
    }

    /**
     * Only WAITING_FOR_MANUFACTURING versions can start production.
     */
    public void validateCanValidate(FormVersion version) {
        if (version.getState() != FormVersionState.WAITING_FOR_MANUFACTURING) {
            throw new BusinessException(
                    "Only WAITING_FOR_MANUFACTURING versions can be validated. Current state: " + version.getState());
        }
    }

    /**
     * Only WAITING_FOR_MANUFACTURING versions can move to IN_PROGRESS.
     */
    public void validateCanStartProduction(FormVersion version) {
        if (version.getState() != FormVersionState.WAITING_FOR_MANUFACTURING) {
            throw new BusinessException(
                    "Only WAITING_FOR_MANUFACTURING versions can start production. Current state: "
                            + version.getState());
        }
    }

    /**
     * Validates a version is not deleted.
     */
    public void validateNotDeleted(FormVersion version) {
        if (Boolean.TRUE.equals(version.getDeleted())) {
            throw new BusinessException("Cannot modify a deleted form version");
        }
    }
}



