package com.pfe.production.domain.palette.model;

import org.springframework.data.annotation.CreatedBy;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.LocalDateTime;
import java.util.List;

@Document(collection = "production_palettes")
public class JobPalette {

    @Id
    private String id;

    @Indexed(unique = true)
    private String paletteNumber; // P2026-XXXX

    private PaletteState state;
    private List<JobInfo> jobs;
    private String machineId;
    private String machineName;
    private LocalDateTime printedAt;
    private String pdfPath;
    private String barcode;
    private Integer quantityToProduce;
    private List<PaletteStepTracking> stepTracking;
    private String parentId;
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

    public String getPaletteNumber() {
        return paletteNumber;
    }

    public void setPaletteNumber(String paletteNumber) {
        this.paletteNumber = paletteNumber;
    }

    public PaletteState getState() {
        return state;
    }

    public void setState(PaletteState state) {
        this.state = state;
    }

    public List<JobInfo> getJobs() {
        return jobs;
    }

    public void setJobs(List<JobInfo> jobs) {
        this.jobs = jobs;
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

    public LocalDateTime getPrintedAt() {
        return printedAt;
    }

    public void setPrintedAt(LocalDateTime printedAt) {
        this.printedAt = printedAt;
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

    public String getBarcode() {
        return barcode;
    }

    public void setBarcode(String barcode) {
        this.barcode = barcode;
    }

    public Integer getQuantityToProduce() {
        return quantityToProduce;
    }

    public void setQuantityToProduce(Integer quantityToProduce) {
        this.quantityToProduce = quantityToProduce;
    }

    public List<PaletteStepTracking> getStepTracking() {
        return stepTracking;
    }

    public void setStepTracking(List<PaletteStepTracking> stepTracking) {
        this.stepTracking = stepTracking;
    }

    public String getParentId() {
        return parentId;
    }

    public void setParentId(String parentId) {
        this.parentId = parentId;
    }

    // ===== Domain Behavior Methods =====

    public static final int MAX_JOBS = 10;

    /**
     * Adds a job to this palette. Validates max capacity.
     * 
     * @throws IllegalStateException if palette is full
     */
    public void addJob(JobInfo jobInfo) {
        if (jobs == null) {
            jobs = new java.util.ArrayList<>();
        }
        if (isFull()) {
            throw new IllegalStateException("Palette is full. Maximum " + MAX_JOBS + " jobs allowed.");
        }
        jobInfo.setPosition(jobs.size() + 1);
        jobs.add(jobInfo);
        this.updatedAt = LocalDateTime.now();
    }

    /**
     * Checks if this palette has reached max capacity.
     */
    public boolean isFull() {
        return jobs != null && jobs.size() >= MAX_JOBS;
    }

    /**
     * Checks if this palette can be started (must be WAITING_FOR_MANUFACTURING).
     */
    public boolean canBePrinted() {
        return state == PaletteState.WAITING_FOR_MANUFACTURING;
    }

    /**
     * Prints this palette: transitions WAITING_FOR_MANUFACTURING → IN_PROGRESS.
     */
    public void print(String pdfPath) {
        if (state != PaletteState.WAITING_FOR_MANUFACTURING) {
            throw new IllegalStateException(
                    "Only WAITING_FOR_MANUFACTURING palettes can be printed. Current: " + state);
        }
        this.state = PaletteState.IN_PROGRESS;
        this.pdfPath = pdfPath;
        this.printedAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
    }

    /**
     * Starts a specific step on this palette.
     */
    public void startStep(String stepName) {
        if (stepTracking == null)
            return;
        stepTracking.stream()
                .filter(st -> st.getStepName().equalsIgnoreCase(stepName))
                .findFirst()
                .ifPresent(st -> {
                    st.setStatus("IN_PROGRESS");
                    st.setStartDate(LocalDateTime.now());
                });
        this.updatedAt = LocalDateTime.now();
    }

    /**
     * Ends a specific step on this palette.
     */
    public void endStep(String stepName) {
        if (stepTracking == null)
            return;
        stepTracking.stream()
                .filter(st -> st.getStepName().equalsIgnoreCase(stepName))
                .findFirst()
                .ifPresent(st -> {
                    st.setStatus("DONE");
                    st.setEndDate(LocalDateTime.now());
                });
        // If all steps are done, transition palette to DONE
        if (areAllStepsDone()) {
            this.state = PaletteState.DONE;
        }
        this.updatedAt = LocalDateTime.now();
    }

    /**
     * Checks if all steps are DONE.
     */
    public boolean areAllStepsDone() {
        return stepTracking != null && !stepTracking.isEmpty()
                && stepTracking.stream().allMatch(st -> "DONE".equals(st.getStatus()));
    }

    /**
     * Generates the PDF file name using SHA-1 hash as specified in the guide.
     * Formula: sha1(paletteNumber + "%PCM%") + ".pdf"
     */
    public String generatePdfFileName() {
        if (paletteNumber == null)
            return null;
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-1");
            byte[] hash = digest.digest((paletteNumber + "%PCM%").getBytes(StandardCharsets.UTF_8));
            StringBuilder sb = new StringBuilder();
            for (byte b : hash) {
                sb.append(String.format("%02x", b));
            }
            return sb.toString() + ".pdf";
        } catch (NoSuchAlgorithmException e) {
            throw new RuntimeException("SHA-1 not available", e);
        }
    }

    // Nested Classes and Enums
    public static class JobInfo {
        private String jobId;
        private String jobNumber;
        private String formNumber;
        private Integer quantity;
        private Integer position; // 1-10

        // Getters and Setters
        public String getJobId() {
            return jobId;
        }

        public void setJobId(String jobId) {
            this.jobId = jobId;
        }

        public String getJobNumber() {
            return jobNumber;
        }

        public void setJobNumber(String jobNumber) {
            this.jobNumber = jobNumber;
        }

        public String getFormNumber() {
            return formNumber;
        }

        public void setFormNumber(String formNumber) {
            this.formNumber = formNumber;
        }

        public Integer getQuantity() {
            return quantity;
        }

        public void setQuantity(Integer quantity) {
            this.quantity = quantity;
        }

        public Integer getPosition() {
            return position;
        }

        public void setPosition(Integer position) {
            this.position = position;
        }
    }

    /**
     * Tracks state per machine step on this palette.
     */
    public static class PaletteStepTracking {
        private String stepName;
        private String machineId;
        private String machineName;
        private String status; // WAITING_FOR_MANUFACTURING, IN_PROGRESS, DONE
        private LocalDateTime startDate;
        private LocalDateTime endDate;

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

        public String getStatus() {
            return status;
        }

        public void setStatus(String status) {
            this.status = status;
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
    }

    public enum PaletteState {
        WAITING_FOR_MANUFACTURING,
        PLANNED,
        IN_PROGRESS,
        DONE
    }
}
