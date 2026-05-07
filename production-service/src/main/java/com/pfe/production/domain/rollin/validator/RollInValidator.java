package com.pfe.production.domain.rollin.validator;

import com.pfe.production.domain.rollin.model.RollIn;

import com.pfe.production.domain.rollin.model.RollIn.RollInStatus;
import com.pfe.production.shared.exception.model.BusinessException;
import org.springframework.stereotype.Component;

/**
 * Domain validator for RollIn aggregate.
 * Encapsulates business rules for raw material rolls.
 */
@Component
public class RollInValidator {

    /**
     * Validates that a roll number is not null or blank.
     */
    public void validateRollNumber(String rollNumber) {
        if (rollNumber == null || rollNumber.isBlank()) {
            throw new BusinessException("Roll number cannot be null or blank");
        }
    }

    /**
     * Validates that quality code is not null or blank.
     */
    public void validateQualityCode(String qualityCode) {
        if (qualityCode == null || qualityCode.isBlank()) {
            throw new BusinessException("Quality code is required for roll");
        }
    }

    /**
     * Validates roll dimensions (width and length must be positive).
     */
    public void validateDimensions(Double width, Double length) {
        if (width == null || width <= 0) {
            throw new BusinessException("Roll width must be positive, got: " + width);
        }
        if (length == null || length <= 0) {
            throw new BusinessException("Roll length must be positive, got: " + length);
        }
    }

    /**
     * Validates that a roll can be allocated (must be IN_STOCK).
     */
    public void validateCanAllocate(RollIn roll) {
        validateNotDeleted(roll);
        if (roll.getStatus() != RollInStatus.IN_STOCK) {
            throw new BusinessException(
                    "Roll " + roll.getRollNumber() + " cannot be allocated. Current status: " + roll.getStatus());
        }
    }

    /**
     * Validates that a roll can be marked as used (must be ALLOCATED).
     */
    public void validateCanMarkUsed(RollIn roll) {
        validateNotDeleted(roll);
        if (roll.getStatus() != RollInStatus.ALLOCATED) {
            throw new BusinessException(
                    "Roll " + roll.getRollNumber() + " must be ALLOCATED before marking as used. Current: "
                            + roll.getStatus());
        }
    }

    /**
     * Validates that a roll can be scrapped (must not be USED).
     */
    public void validateCanScrap(RollIn roll) {
        validateNotDeleted(roll);
        if (roll.getStatus() == RollInStatus.USED) {
            throw new BusinessException(
                    "Cannot scrap a roll that has already been used: " + roll.getRollNumber());
        }
    }

    /**
     * Validates that a roll is not deleted.
     */
    public void validateNotDeleted(RollIn roll) {
        if (Boolean.TRUE.equals(roll.getDeleted())) {
            throw new BusinessException("Cannot modify a deleted roll: " + roll.getRollNumber());
        }
    }
}



