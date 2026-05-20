package com.pfe.production.domain.rollsout.model;

import org.springframework.data.annotation.CreatedBy;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;
import java.util.List;

@Document(collection = "production_rolls_out")
public class RollsOut {

    @Id
    private String id;

    @Indexed(unique = true)
    private String rollsOutNumber;

    private String barcode;
    private String status;
    private String formVersionId;
    private String formNumber;

    private RollsOutState state;
    private String pdfPath;
    private String pdfUrl;
    private String machineId;
    private List<String> rollInIds;
    private List<String> formIds;
    private List<String> formVersionIds;
    private Integer quantityProduced;

    private List<RollsOutStep> steps;
    private List<RollsOutSection> sections;
    private Size size;

    private Boolean deleted = false;

    @CreatedBy
    private String createdBy;

    @CreatedDate
    private LocalDateTime createdAt;

    @LastModifiedDate
    private LocalDateTime updatedAt;

    // Getters and Setters
    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getRollsOutNumber() { return rollsOutNumber; }
    public void setRollsOutNumber(String rollsOutNumber) { this.rollsOutNumber = rollsOutNumber; }
    public String getBarcode() { return barcode; }
    public void setBarcode(String barcode) { this.barcode = barcode; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getFormVersionId() { return formVersionId; }
    public void setFormVersionId(String formVersionId) { this.formVersionId = formVersionId; }
    public String getFormNumber() { return formNumber; }
    public void setFormNumber(String formNumber) { this.formNumber = formNumber; }
    public RollsOutState getState() { return state; }
    public void setState(RollsOutState state) { this.state = state; }
    public String getPdfPath() { return pdfPath; }
    public void setPdfPath(String pdfPath) { this.pdfPath = pdfPath; }
    public String getPdfUrl() { return pdfUrl; }
    public void setPdfUrl(String pdfUrl) { this.pdfUrl = pdfUrl; }
    public String getMachineId() { return machineId; }
    public void setMachineId(String machineId) { this.machineId = machineId; }
    public List<String> getRollInIds() { return rollInIds; }
    public void setRollInIds(List<String> rollInIds) { this.rollInIds = rollInIds; }
    public List<String> getFormIds() { return formIds; }
    public void setFormIds(List<String> formIds) { this.formIds = formIds; }
    public List<String> getFormVersionIds() { return formVersionIds; }
    public void setFormVersionIds(List<String> formVersionIds) { this.formVersionIds = formVersionIds; }
    public Integer getQuantityProduced() { return quantityProduced; }
    public void setQuantityProduced(Integer quantityProduced) { this.quantityProduced = quantityProduced; }
    public List<RollsOutStep> getSteps() { return steps; }
    public void setSteps(List<RollsOutStep> steps) { this.steps = steps; }
    public List<RollsOutSection> getSections() { return sections; }
    public void setSections(List<RollsOutSection> sections) { this.sections = sections; }
    public Size getSize() { return size; }
    public void setSize(Size size) { this.size = size; }
    public Boolean getDeleted() { return deleted; }
    public void setDeleted(Boolean deleted) { this.deleted = deleted; }
    public String getCreatedBy() { return createdBy; }
    public void setCreatedBy(String createdBy) { this.createdBy = createdBy; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }

    public void startRollsOut(String machineId, String userId) {
        if (steps != null) {
            for (RollsOutStep step : steps) {
                if (step.getMachineId().equals(machineId)) {
                    step.setState("IN_PROGRESS");
                    step.setStartedBy(userId);
                }
            }
        }
        this.state = RollsOutState.IN_PROGRESS;
        this.updatedAt = LocalDateTime.now();
    }

    public void endRollsOut(String machineId, String userId) {
        if (steps != null) {
            for (RollsOutStep step : steps) {
                if (step.getMachineId().equals(machineId)) {
                    step.setState("DONE");
                    step.setFinishedBy(userId);
                }
            }
        }
        // Check if all steps are DONE
        boolean allDone = steps != null && steps.stream().allMatch(s -> "DONE".equals(s.getState()));
        if (allDone) {
            this.state = RollsOutState.DONE;
            this.status = "FINISHED";
        }
        this.updatedAt = LocalDateTime.now();
    }

    public static class RollsOutStep {
        private String machineId;
        private String state; // PENDING, IN_PROGRESS, DONE
        private String startedBy;
        private String finishedBy;
        private LocalDateTime expectedStartDateTime;
        private LocalDateTime expectedEndDateTime;

        public String getMachineId() { return machineId; }
        public void setMachineId(String machineId) { this.machineId = machineId; }
        public String getState() { return state; }
        public void setState(String state) { this.state = state; }
        public String getStartedBy() { return startedBy; }
        public void setStartedBy(String startedBy) { this.startedBy = startedBy; }
        public String getFinishedBy() { return finishedBy; }
        public void setFinishedBy(String finishedBy) { this.finishedBy = finishedBy; }
        public LocalDateTime getExpectedStartDateTime() { return expectedStartDateTime; }
        public void setExpectedStartDateTime(LocalDateTime expectedStartDateTime) { this.expectedStartDateTime = expectedStartDateTime; }
        public LocalDateTime getExpectedEndDateTime() { return expectedEndDateTime; }
        public void setExpectedEndDateTime(LocalDateTime expectedEndDateTime) { this.expectedEndDateTime = expectedEndDateTime; }
    }

    public static class RollsOutSection {
        private String formVersionId;
        private Integer repetition;

        public String getFormVersionId() { return formVersionId; }
        public void setFormVersionId(String formVersionId) { this.formVersionId = formVersionId; }
        public Integer getRepetition() { return repetition; }
        public void setRepetition(Integer repetition) { this.repetition = repetition; }
    }

    public enum RollsOutState {
        CREATED,
        IN_PROGRESS,
        DONE,
        ERROR
    }
}
