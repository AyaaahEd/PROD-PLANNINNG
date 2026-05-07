package com.pfe.production.domain.formversion.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDateTime;

public record FormVersionPlanRequest(
    @NotBlank String machineId,
    @NotBlank String machineName,
    String machineLocation,
    @NotNull LocalDateTime startDate,
    String quality,
    boolean hasBorder,
    Double width,
    Double height,
    Integer pieces
) {}
