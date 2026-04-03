package com.pfe.production.domain.rollin.model;

import org.springframework.data.annotation.CreatedBy;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;

@Document(collection = "production_rolls")
public class RollIn {

    @Id
    private String id;

    @Indexed(unique = true)
    private String rollNumber;

    private String supplierCode;
    private String qualityCode; // e.g., "200", "500"
    private Double width; // mm or cm
    private Double length; // meters
    private RollInStatus status;
    private String intexId;
    private String allocatedToFormVersionId;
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

    public String getRollNumber() {
        return rollNumber;
    }

    public void setRollNumber(String rollNumber) {
        this.rollNumber = rollNumber;
    }

    public String getSupplierCode() {
        return supplierCode;
    }

    public void setSupplierCode(String supplierCode) {
        this.supplierCode = supplierCode;
    }

    public String getQualityCode() {
        return qualityCode;
    }

    public void setQualityCode(String qualityCode) {
        this.qualityCode = qualityCode;
    }

    public Double getWidth() {
        return width;
    }

    public void setWidth(Double width) {
        this.width = width;
    }

    public Double getLength() {
        return length;
    }

    public void setLength(Double length) {
        this.length = length;
    }

    public RollInStatus getStatus() {
        return status;
    }

    public void setStatus(RollInStatus status) {
        this.status = status;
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

    public String getIntexId() {
        return intexId;
    }

    public void setIntexId(String intexId) {
        this.intexId = intexId;
    }

    public String getAllocatedToFormVersionId() {
        return allocatedToFormVersionId;
    }

    public void setAllocatedToFormVersionId(String allocatedToFormVersionId) {
        this.allocatedToFormVersionId = allocatedToFormVersionId;
    }

    public enum RollInStatus {
        NEW,
        IN_STOCK,
        ALLOCATED,
        USED,
        SCRAPPED
    }
}
