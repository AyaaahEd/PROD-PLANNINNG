package com.pfe.production.domain.error.model;

import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;

@Document(collection = "production_errors")
public class ErrorEntry {

    @Id
    private String id;

    private String entityType; // e.g. "JOB", "MACHINE"
    private String entityId;

    private String errorCode;
    private String errorMessage;
    private String stackTrace;
    private String comment;
    private String prepressInfo;
    private Integer quantity;
    private String jobId;
    private String orderItemId;
    private String machineId;
    private String rollsOutId;

    private ErrorStatus status = ErrorStatus.NEW;

    private String resolvedBy;
    private LocalDateTime resolvedAt;
    private String resolution;

    @CreatedDate
    private LocalDateTime createdAt;

    // Getters and Setters

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getEntityType() {
        return entityType;
    }

    public void setEntityType(String entityType) {
        this.entityType = entityType;
    }

    public String getEntityId() {
        return entityId;
    }

    public void setEntityId(String entityId) {
        this.entityId = entityId;
    }

    public String getErrorCode() {
        return errorCode;
    }

    public void setErrorCode(String errorCode) {
        this.errorCode = errorCode;
    }

    public String getErrorMessage() {
        return errorMessage;
    }

    public void setErrorMessage(String errorMessage) {
        this.errorMessage = errorMessage;
    }

    public String getStackTrace() {
        return stackTrace;
    }

    public void setStackTrace(String stackTrace) {
        this.stackTrace = stackTrace;
    }

    public ErrorStatus getStatus() {
        return status;
    }

    public void setStatus(ErrorStatus status) {
        this.status = status;
    }

    public String getResolvedBy() {
        return resolvedBy;
    }

    public void setResolvedBy(String resolvedBy) {
        this.resolvedBy = resolvedBy;
    }

    public LocalDateTime getResolvedAt() {
        return resolvedAt;
    }

    public void setResolvedAt(LocalDateTime resolvedAt) {
        this.resolvedAt = resolvedAt;
    }

    public String getResolution() {
        return resolution;
    }

    public void setResolution(String resolution) {
        this.resolution = resolution;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public String getComment() {
        return comment;
    }

    public void setComment(String comment) {
        this.comment = comment;
    }

    public String getPrepressInfo() {
        return prepressInfo;
    }

    public void setPrepressInfo(String prepressInfo) {
        this.prepressInfo = prepressInfo;
    }

    public Integer getQuantity() {
        return quantity;
    }

    public void setQuantity(Integer quantity) {
        this.quantity = quantity;
    }

    public String getJobId() {
        return jobId;
    }

    public void setJobId(String jobId) {
        this.jobId = jobId;
    }

    public String getOrderItemId() {
        return orderItemId;
    }

    public void setOrderItemId(String orderItemId) {
        this.orderItemId = orderItemId;
    }

    public String getMachineId() {
        return machineId;
    }

    public void setMachineId(String machineId) {
        this.machineId = machineId;
    }

    public String getRollsOutId() {
        return rollsOutId;
    }

    public void setRollsOutId(String rollsOutId) {
        this.rollsOutId = rollsOutId;
    }

    // ===== Domain Behavior Methods =====

    /**
     * Transition: NEW → INVESTIGATING
     */
    public void investigate() {
        if (this.status != ErrorStatus.NEW) {
            throw new IllegalStateException("Can only investigate errors in NEW state. Current: " + status);
        }
        this.status = ErrorStatus.INVESTIGATING;
    }

    /**
     * Transition: NEW/INVESTIGATING → RESOLVED
     */
    public void resolve(String resolution, String resolvedBy) {
        if (this.status != ErrorStatus.NEW && this.status != ErrorStatus.INVESTIGATING) {
            throw new IllegalStateException(
                    "Can only resolve errors in NEW or INVESTIGATING state. Current: " + status);
        }
        this.status = ErrorStatus.RESOLVED;
        this.resolution = resolution;
        this.resolvedBy = resolvedBy;
        this.resolvedAt = LocalDateTime.now();
    }

    /**
     * Transition: NEW/INVESTIGATING → IGNORED
     */
    public void ignore(String reason) {
        if (this.status != ErrorStatus.NEW && this.status != ErrorStatus.INVESTIGATING) {
            throw new IllegalStateException("Can only ignore errors in NEW or INVESTIGATING state. Current: " + status);
        }
        this.status = ErrorStatus.IGNORED;
        this.resolution = reason;
        this.resolvedAt = LocalDateTime.now();
    }

    public enum ErrorStatus {
        NEW,
        INVESTIGATING,
        RESOLVED,
        IGNORED
    }
}
