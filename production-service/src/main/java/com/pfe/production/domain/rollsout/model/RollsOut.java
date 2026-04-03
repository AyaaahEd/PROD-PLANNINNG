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

    private String formVersionId;
    private String formNumber;

    private RollsOutState state;
    private String pdfPath;
    private String machineId;
    private List<String> rollInIds;
    private Integer quantityProduced;
    private List<String> formVersionIds;

    private Boolean deleted = false;

    @CreatedBy
    private String createdBy;

    @CreatedDate
    private LocalDateTime createdAt;

    @LastModifiedDate
    private LocalDateTime updatedAt;

    // Getters and Setters

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getRollsOutNumber() {
        return rollsOutNumber;
    }

    public void setRollsOutNumber(String rollsOutNumber) {
        this.rollsOutNumber = rollsOutNumber;
    }

    public String getFormVersionId() {
        return formVersionId;
    }

    public void setFormVersionId(String formVersionId) {
        this.formVersionId = formVersionId;
    }

    public String getFormNumber() {
        return formNumber;
    }

    public void setFormNumber(String formNumber) {
        this.formNumber = formNumber;
    }

    public RollsOutState getState() {
        return state;
    }

    public void setState(RollsOutState state) {
        this.state = state;
    }

    public String getPdfPath() {
        return pdfPath;
    }

    public void setPdfPath(String pdfPath) {
        this.pdfPath = pdfPath;
    }

    public Boolean getDeleted() {
        return deleted;
    }

    public void setDeleted(Boolean deleted) {
        this.deleted = deleted;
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

    public String getMachineId() {
        return machineId;
    }

    public void setMachineId(String machineId) {
        this.machineId = machineId;
    }

    public List<String> getRollInIds() {
        return rollInIds;
    }

    public void setRollInIds(List<String> rollInIds) {
        this.rollInIds = rollInIds;
    }

    public Integer getQuantityProduced() {
        return quantityProduced;
    }

    public void setQuantityProduced(Integer quantityProduced) {
        this.quantityProduced = quantityProduced;
    }

    public List<String> getFormVersionIds() {
        return formVersionIds;
    }

    public void setFormVersionIds(List<String> formVersionIds) {
        this.formVersionIds = formVersionIds;
    }

    // ===== Domain Behavior Methods =====

    /**
     * Starts printing: PENDING → PRINTING.
     */
    public void start() {
        if (this.state != RollsOutState.PENDING) {
            throw new IllegalStateException("RollsOut can only be started from PENDING state. Current: " + state);
        }
        this.state = RollsOutState.PRINTING;
        this.updatedAt = LocalDateTime.now();
    }

    /**
     * Finishes printing: PRINTING → FINISHED.
     */
    public void finish() {
        if (this.state != RollsOutState.PRINTING) {
            throw new IllegalStateException("RollsOut can only be finished from PRINTING state. Current: " + state);
        }
        this.state = RollsOutState.FINISHED;
        this.updatedAt = LocalDateTime.now();
    }

    /**
     * Marks an error: any state → ERROR.
     */
    public void markError() {
        this.state = RollsOutState.ERROR;
        this.updatedAt = LocalDateTime.now();
    }

    public enum RollsOutState {
        PENDING,
        PRINTING,
        FINISHED,
        ERROR
    }
}
