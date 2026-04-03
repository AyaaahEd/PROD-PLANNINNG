package com.pfe.production.domain.machine.dto;

import com.pfe.production.domain.machine.model.Machine;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import java.util.List;

public record CreateMachineRequest(
        @NotEmpty(message = "Name is required") String name,

        Machine.MachineStatus status,

        Machine.MachineProcessus processus,

        Double efficiency,

        String location,

        @NotNull(message = "Processing type is required") Machine.MachineProcessing processing,

        Machine.Setup setup,

        List<Machine.Speed> speeds,

        Machine.WorkTimes workTimes) {
}

