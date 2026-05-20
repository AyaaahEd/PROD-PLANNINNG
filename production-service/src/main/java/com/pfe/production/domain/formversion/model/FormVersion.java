package com.pfe.production.domain.formversion.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;
import java.util.List;

@Document(collection = "form_versions")
public class FormVersion {

    @Id
    private String id;
    private String formId;
    private String formNumber;
    private Integer versionNumber;
    private FormVersionState state;
    private Planning planning;
    private List<StepTracking> stepTracking; // Per-machine expected start/end times
    private Integer repetition; // How many repetitions planned
    private Integer usedRepetitions; // How many actually produced
    private LocalDateTime expectedFinishDate; // Calculated end date for all steps
    private Boolean isTemporary; // Provisional planning flag
    private Boolean fixed; // Locked/immovable flag
    private String groupedId; // Links related form versions
    private List<String> rollsOutIds;
    private Boolean deleted = false;
    private String quality;
    private Boolean hasBorder;
    private String createdBy;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    // Getters and Setters
    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getFormId() {
        return formId;
    }

    public void setFormId(String formId) {
        this.formId = formId;
    }

    public String getFormNumber() {
        return formNumber;
    }

    public void setFormNumber(String formNumber) {
        this.formNumber = formNumber;
    }

    public Integer getVersionNumber() {
        return versionNumber;
    }

    public void setVersionNumber(Integer versionNumber) {
        this.versionNumber = versionNumber;
    }

    public FormVersionState getState() {
        return state;
    }

    public void setState(FormVersionState state) {
        this.state = state;
    }

    public Planning getPlanning() {
        return planning;
    }

    public void setPlanning(Planning planning) {
        this.planning = planning;
    }

    public List<String> getRollsOutIds() {
        return rollsOutIds;
    }

    public void setRollsOutIds(List<String> rollsOutIds) {
        this.rollsOutIds = rollsOutIds;
    }

    public List<StepTracking> getStepTracking() {
        return stepTracking;
    }

    public void setStepTracking(List<StepTracking> stepTracking) {
        this.stepTracking = stepTracking;
    }

    public Integer getRepetition() {
        return repetition;
    }

    public void setRepetition(Integer repetition) {
        this.repetition = repetition;
    }

    public Integer getUsedRepetitions() {
        return usedRepetitions;
    }

    public void setUsedRepetitions(Integer usedRepetitions) {
        this.usedRepetitions = usedRepetitions;
    }

    public LocalDateTime getExpectedFinishDate() {
        return expectedFinishDate;
    }

    public void setExpectedFinishDate(LocalDateTime expectedFinishDate) {
        this.expectedFinishDate = expectedFinishDate;
    }

    public Boolean getIsTemporary() {
        return isTemporary;
    }

    public void setIsTemporary(Boolean isTemporary) {
        this.isTemporary = isTemporary;
    }

    public Boolean getFixed() {
        return fixed;
    }

    public void setFixed(Boolean fixed) {
        this.fixed = fixed;
    }

    public String getGroupedId() {
        return groupedId;
    }

    public void setGroupedId(String groupedId) {
        this.groupedId = groupedId;
    }

    public Boolean getDeleted() {
        return deleted;
    }

    public void setDeleted(Boolean deleted) {
        this.deleted = deleted;
    }

    public String getQuality() {
        return quality;
    }

    public void setQuality(String quality) {
        this.quality = quality;
    }

    public Boolean getHasBorder() {
        return hasBorder;
    }

    public void setHasBorder(Boolean hasBorder) {
        this.hasBorder = hasBorder;
    }

    public String getCreatedBy() {
        return createdBy;
    }

    public void setCreatedBy(String createdBy) {
        this.createdBy = createdBy;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }

    // ===== Domain Behavior Methods =====

    /**
     * Validates this version (WAITING_FOR_MANUFACTURING → IN_PROGRESS).
     * 
     * @throws IllegalStateException if not in WAITING_FOR_MANUFACTURING state
     */
    public void validate() {
        if (this.state != FormVersionState.WAITING_FOR_MANUFACTURING) {
            throw new IllegalStateException(
                    "Only WAITING_FOR_MANUFACTURING versions can be validated. Current state: " + state);
        }
        this.state = FormVersionState.IN_PROGRESS;
        this.updatedAt = LocalDateTime.now();
    }

    /**
     * Starts production for this version (alias for validate).
     * 
     * @throws IllegalStateException if not in WAITING_FOR_MANUFACTURING state
     */
    public void startProduction() {
        if (this.state != FormVersionState.WAITING_FOR_MANUFACTURING) {
            throw new IllegalStateException(
                    "Only WAITING_FOR_MANUFACTURING versions can start production. Current state: " + state);
        }
        this.state = FormVersionState.IN_PROGRESS;
        this.updatedAt = LocalDateTime.now();
    }

    /**
     * Completes this version (IN_PROGRESS → DONE).
     * 
     * @throws IllegalStateException if not in IN_PROGRESS state
     */
    public void complete() {
        if (this.state != FormVersionState.IN_PROGRESS) {
            throw new IllegalStateException(
                    "Only IN_PROGRESS versions can be completed. Current state: " + state);
        }
        this.state = FormVersionState.DONE;
        this.updatedAt = LocalDateTime.now();
    }

    /**
     * Checks if this version's planning overlaps with a given time range.
     */
    public boolean isPlanningOverlapping(LocalDateTime otherStart, LocalDateTime otherEnd) {
        if (planning == null || planning.getStartDate() == null || planning.getEndDate() == null) {
            return false;
        }
        return planning.getStartDate().isBefore(otherEnd) && planning.getEndDate().isAfter(otherStart);
    }

    /**
     * Checks if this version can be deleted.
     * Guide rule: Cannot be deleted if state ≠ WAITING_FOR_MANUFACTURING.
     */
    public boolean canBeDeleted() {
        return this.state == FormVersionState.WAITING_FOR_MANUFACTURING;
    }

    /**
     * Checks if printing is complete based on used repetitions.
     * Guide rule: When usedRepetitions >= repetition → printing step auto-ended.
     */
    public boolean isPrintingComplete() {
        if (repetition == null || usedRepetitions == null)
            return false;
        return usedRepetitions >= repetition;
    }

    /**
     * Increments usedRepetitions (called when RollsOut is created).
     */
    public void incrementUsedRepetitions() {
        if (this.usedRepetitions == null) {
            this.usedRepetitions = 0;
        }
        this.usedRepetitions++;
        this.updatedAt = LocalDateTime.now();
    }

    /**
     * Business Rule: A version is late if it's planned, the start time has passed,
     * but it hasn't actually started production (state is still WAITING or PLANNED).
     */
    public boolean isLateButNotStarted() {
        return planning != null 
                && planning.getStartDate() != null
                && LocalDateTime.now().isAfter(planning.getStartDate())
                && (state == FormVersionState.WAITING_FOR_MANUFACTURING || state == FormVersionState.PLANNED);
    }

    /**
     * Returns the color to display in the UI.
     */
    public String getDisplayColor() {
        return isLateButNotStarted() ? "RED" : "NORMAL";
    }

    /**
     * Returns the quality name with a warning indicator if late.
     */
    public String getDisplayQualityName() {
        return isLateButNotStarted()
                ? "🔴 " + quality
                : quality;
    }

    // Nested Classes
    public static class Planning {
        private String machineId;
        private String machineName;
        private String machineLocation;
        private LocalDateTime startDate;
        private LocalDateTime endDate;
        private Integer plannedQuantity;
        private Integer actualQuantity;
        private String status;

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

        public String getMachineLocation() {
            return machineLocation;
        }

        public void setMachineLocation(String machineLocation) {
            this.machineLocation = machineLocation;
        }

        public LocalDateTime getStartDate() {
            return startDate;
        }

        public void setStartDate(LocalDateTime startDate) {
            this.startDate = startDate;
        }

        public LocalDateTime getEndDate() {
            return endDate;
        }

        public void setEndDate(LocalDateTime endDate) {
            this.endDate = endDate;
        }

        public Integer getPlannedQuantity() {
            return plannedQuantity;
        }

        public void setPlannedQuantity(Integer plannedQuantity) {
            this.plannedQuantity = plannedQuantity;
        }

        public Integer getActualQuantity() {
            return actualQuantity;
        }

        public void setActualQuantity(Integer actualQuantity) {
            this.actualQuantity = actualQuantity;
        }

        public String getStatus() {
            return status;
        }

        public void setStatus(String status) {
            this.status = status;
        }
    }

    /**
     * Tracks expected start/end times for each machine step.
     */
    public static class StepTracking {
        private String stepName;
        private String machineId;
        private String machineName;
        private LocalDateTime expectedStart;
        private LocalDateTime expectedEnd;
        private String status;

        public String getStepName() {
            return stepName;
        }

        public void setStepName(String stepName) {
            this.stepName = stepName;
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

        public LocalDateTime getExpectedStart() {
            return expectedStart;
        }

        public void setExpectedStart(LocalDateTime expectedStart) {
            this.expectedStart = expectedStart;
        }

        public LocalDateTime getExpectedEnd() {
            return expectedEnd;
        }

        public void setExpectedEnd(LocalDateTime expectedEnd) {
            this.expectedEnd = expectedEnd;
        }

        public String getStatus() {
            return status;
        }

        public void setStatus(String status) {
            this.status = status;
        }

        public StepTracking reset() {
            this.status = "WAITING_FOR_MANUFACTURING";
            return this;
        }
    }

    public enum FormVersionState {
        WAITING_FOR_MANUFACTURING,
        PLANNED,
        IN_PROGRESS,
        DONE
    }
}
