package com.pfe.production.domain.planning.model;

import org.springframework.data.mongodb.core.index.Indexed;

public class Step {

    @Indexed(name = "idx_machine_time")
    private String machineId;
    
    private int durationMinutes;
    private boolean fixed;

    public String getMachineId() {
        return machineId;
    }

    public void setMachineId(String machineId) {
        this.machineId = machineId;
    }

    public int getDurationMinutes() {
        return durationMinutes;
    }

    public void setDurationMinutes(int durationMinutes) {
        this.durationMinutes = durationMinutes;
    }

    public boolean isFixed() {
        return fixed;
    }

    public void setFixed(boolean fixed) {
        this.fixed = fixed;
    }
}
