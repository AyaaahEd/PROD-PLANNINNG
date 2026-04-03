package com.pfe.production.domain.formversion.dto;

import com.pfe.production.domain.formversion.model.FormVersion;
import jakarta.validation.constraints.NotEmpty;
import java.time.LocalDateTime;
import java.util.List;

/**
 * Request DTO for bulk creation of FormVersions.
 *
 * <p>All selected forms will receive a new FormVersion with state
 * {@code WAITING_FOR_MANUFACTURING}.  The optional planning block is shared
 * across all created versions; each version gets its own auto-calculated
 * endDate based on the form's capacityTime and the provided plannedQuantity.
 */
public record BulkCreateFormVersionRequest(

        /** IDs of the forms to plan. Must contain at least one element. */
        @NotEmpty(message = "Au moins un formulaire doit être sélectionné")
        List<String> formIds,

        /**
         * Common start date/time for the planning block.
         * If null, the versions are created without planning (manual scheduling later).
         */
        LocalDateTime startDate,

        /**
         * Optional machine to assign to all versions.
         * If null, the planning block will have no machine assignment.
         */
        String machineId,

        /**
         * Optional machine name (denormalized for display).
         */
        String machineName,

        /**
         * Optional machine location (denormalized for display).
         */
        String machineLocation,

        /**
         * Quantity to plan per form version.
         * If null, defaults to the form's own repetition value.
         */
        Integer plannedQuantity,

        /**
         * Target state for the created FormVersions.
         * Defaults to {@code WAITING_FOR_MANUFACTURING} when null.
         */
        FormVersion.FormVersionState targetState

) {}

