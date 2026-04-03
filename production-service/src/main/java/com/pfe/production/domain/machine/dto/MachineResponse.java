package com.pfe.production.domain.machine.dto;

import com.pfe.production.domain.machine.model.Machine;

import java.time.LocalDateTime;
import java.util.List;

public record MachineResponse(
        String id,
        String name,
        Machine.MachineStatus status,
        Machine.MachineProcessus processus,
        Double efficiency,
        String location,
        Machine.MachineProcessing processing,
        Machine.Setup setup,
        List<Machine.Speed> speeds,
        Machine.WorkTimes workTimes,
        List<Machine.Reservation> reservations,
        String createdBy,
        LocalDateTime createdAt,
        LocalDateTime updatedAt) {
    public static MachineResponse fromEntity(Machine machine) {
        return new MachineResponse(
                machine.getId(),
                machine.getName(),
                machine.getStatus(),
                machine.getProcessus(),
                machine.getEfficiency(),
                machine.getLocation(),
                machine.getProcessing(),
                machine.getSetup(),
                machine.getSpeeds(),
                machine.getWorkTimes(),
                machine.getReservations(),
                machine.getCreatedBy(),
                machine.getCreatedAt(),
                machine.getUpdatedAt());
    }
}

