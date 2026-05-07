package com.pfe.production.shared.workflow.model;

public class WorkflowStep {
    private String machineId;
    private String machineName;
    private String type;
    private int priority;

    public WorkflowStep() {
    }

    public WorkflowStep(String machineId, String machineName, String type, int priority) {
        this.machineId = machineId;
        this.machineName = machineName;
        this.type = type;
        this.priority = priority;
    }

    public String getMachineId() {
        return machineId;
    }

    public void setMachineId(String machineId) {
        this.machineId = machineId;
    }

    public String getMachineName() {
        return machineName;
    }

    public void setMachineName(String machineName) {
        this.machineName = machineName;
    }

    public String getType() {
        return type;
    }

    public void setType(String type) {
        this.type = type;
    }

    public int getPriority() {
        return priority;
    }

    public void setPriority(int priority) {
        this.priority = priority;
    }
}

