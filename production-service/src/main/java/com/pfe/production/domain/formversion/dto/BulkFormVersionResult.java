package com.pfe.production.domain.formversion.dto;

import java.time.LocalDateTime;
import java.util.List;

/**
 * Response wrapper for a bulk FormVersion creation.
 *
 * <p>Contains the list of created versions and a summary of any failures so the
 * caller can display partial successes (e.g. Form X was skipped because it does
 * not exist, while Forms Y and Z were planned successfully).
 */
public record BulkFormVersionResult(

        /** Successfully created FormVersion responses. */
        List<FormVersionResponse> created,

        /** Errors that prevented individual forms from being processed. */
        List<FormVersionError> errors,

        /** Total number of forms submitted. */
        int totalRequested,

        /** Number of versions actually created. */
        int totalCreated,

        /** Number of forms that could not be processed. */
        int totalFailed,

        /** Timestamp of the bulk operation. */
        LocalDateTime processedAt

) {

    // ── Nested error record ────────────────────────────────────────────────────

    /**
     * Describes why a single form could not receive a new FormVersion.
     */
    public record FormVersionError(
            String formId,
            String formNumber,
            String reason
    ) {}

    // ── Factory ───────────────────────────────────────────────────────────────

    public static BulkFormVersionResult of(
            List<FormVersionResponse> created,
            List<FormVersionError> errors
    ) {
        return new BulkFormVersionResult(
                created,
                errors,
                created.size() + errors.size(),
                created.size(),
                errors.size(),
                LocalDateTime.now()
        );
    }
}

