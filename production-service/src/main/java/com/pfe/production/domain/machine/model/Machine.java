package com.pfe.production.domain.machine.model;

import org.springframework.data.annotation.CreatedBy;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Document(collection = "production_machines")
public class Machine {

    public static final List<String> PRINTING_MACHINES = List.of("M-PRINT-01", "M-PRINT-02"); // Add more as needed

    @Id
    private String id;

    @Indexed(unique = true)
    private String name;

    private MachineStatus status;
    private MachineProcessus processus;
    private Double efficiency;
    private String location;
    private MachineProcessing processing; // Printing, Cutting, Coating, Sewing
    private MachineType machineType;
    private Setup setup;
    private List<Speed> speeds;
    private WorkTimes workTimes;
    private List<Reservation> reservations;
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

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public MachineStatus getStatus() {
        return status;
    }

    public void setStatus(MachineStatus status) {
        this.status = status;
    }

    public MachineProcessus getProcessus() {
        return processus;
    }

    public void setProcessus(MachineProcessus processus) {
        this.processus = processus;
    }

    public Double getEfficiency() {
        return efficiency;
    }

    public void setEfficiency(Double efficiency) {
        this.efficiency = efficiency;
    }

    public String getLocation() {
        return location;
    }

    public void setLocation(String location) {
        this.location = location;
    }

    public MachineProcessing getProcessing() {
        return processing;
    }

    public void setProcessing(MachineProcessing processing) {
        this.processing = processing;
    }

    public MachineType getMachineType() {
        return machineType;
    }

    public void setMachineType(MachineType machineType) {
        this.machineType = machineType;
    }

    public Setup getSetup() {
        return setup;
    }

    public void setSetup(Setup setup) {
        this.setup = setup;
    }

    public List<Speed> getSpeeds() {
        return speeds;
    }

    public void setSpeeds(List<Speed> speeds) {
        this.speeds = speeds;
    }

    public WorkTimes getWorkTimes() {
        return workTimes;
    }

    public void setWorkTimes(WorkTimes workTimes) {
        this.workTimes = workTimes;
    }

    public List<Reservation> getReservations() {
        return reservations;
    }

    public void setReservations(List<Reservation> reservations) {
        this.reservations = reservations;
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

    // ===== Domain Behavior Methods =====

    /**
     * Checks if this machine is available during the given time range.
     */
    public boolean isAvailableDuring(LocalDateTime start, LocalDateTime end) {
        if (reservations == null || reservations.isEmpty())
            return true;
        return reservations.stream()
                .noneMatch(r -> r.getStartDate().isBefore(end) && r.getEndDate().isAfter(start));
    }

    /**
     * Adds a reservation to this machine after validating no overlap.
     * 
     * @throws IllegalStateException if reservation overlaps with existing ones
     */
    public void addReservation(Reservation reservation) {
        if (reservations == null) {
            reservations = new java.util.ArrayList<>();
        }
        if (!isAvailableDuring(reservation.getStartDate(), reservation.getEndDate())) {
            throw new IllegalStateException("Reservation overlaps with existing reservation on machine: " + name);
        }
        if (reservation.getId() == null) {
            reservation.setId(java.util.UUID.randomUUID().toString());
        }
        reservations.add(reservation);
        this.updatedAt = LocalDateTime.now();
    }

    /**
     * Gets the speed configuration for a given quality code.
     * 
     * @throws IllegalArgumentException if no matching speed found
     */
    public Speed getSpeedForQuality(String qualityCode) {
        if (speeds == null || speeds.isEmpty()) {
            throw new IllegalArgumentException("No speed configurations defined for machine: " + name);
        }
        return speeds.stream()
                .filter(s -> qualityCode.equals(s.getQualityCode()))
                .findFirst()
                .orElseThrow(() -> new IllegalArgumentException(
                        "No speed configuration found for quality code: " + qualityCode + " on machine: " + name));
    }

    // Nested Classes

    public static class Setup {
        private Integer setupTime;
        private String unit; // Minutes

        public Integer getSetupTime() {
            return setupTime;
        }

        public void setSetupTime(Integer setupTime) {
            this.setupTime = setupTime;
        }

        public String getUnit() {
            return unit;
        }

        public void setUnit(String unit) {
            this.unit = unit;
        }
    }

    /**
     * Speed calculation types as defined in Section 14.
     */
    public enum SpeedType {
        /** (width × height × pieces) / (range × efficiency) */
        SQUARE_METER_RANGE,
        /** pieces / (range × efficiency) */
        PIECES_RANGE,
        /** (height × pieces) / (speed × efficiency) */
        METER,
        /** (2w + 2h) × pieces / (speed × efficiency) */
        METER_CIRCUMFERENCE
    }

    public static class Speed {
        private String qualityCode;
        private Double speed;
        private String unit; // m/h, units/h
        private SpeedType speedType;
        private Double efficiency; // 0.0-1.0
        private Double range; // for range-based speed types

        public String getQualityCode() {
            return qualityCode;
        }

        public void setQualityCode(String qualityCode) {
            this.qualityCode = qualityCode;
        }

        public Double getSpeed() {
            return speed;
        }

        public void setSpeed(Double speed) {
            this.speed = speed;
        }

        public String getUnit() {
            return unit;
        }

        public void setUnit(String unit) {
            this.unit = unit;
        }

        public SpeedType getSpeedType() {
            return speedType;
        }

        public void setSpeedType(SpeedType speedType) {
            this.speedType = speedType;
        }

        public Double getEfficiency() {
            return efficiency;
        }

        public void setEfficiency(Double efficiency) {
            this.efficiency = efficiency;
        }

        public Double getRange() {
            return range;
        }

        public void setRange(Double range) {
            this.range = range;
        }
    }

    public static class WorkTimes {
        private List<RegularWorkTime> regular;
        private List<OtherWorkTime> other;

        public List<RegularWorkTime> getRegular() {
            return regular;
        }

        public void setRegular(List<RegularWorkTime> regular) {
            this.regular = regular;
        }

        public List<OtherWorkTime> getOther() {
            return other;
        }

        public void setOther(List<OtherWorkTime> other) {
            this.other = other;
        }
    }

    public static class RegularWorkTime {
        private String dayOfWeek; // MONDAY, TUESDAY...
        private LocalTime startTime;
        private LocalTime endTime;

        public String getDayOfWeek() {
            return dayOfWeek;
        }

        public void setDayOfWeek(String dayOfWeek) {
            this.dayOfWeek = dayOfWeek;
        }

        public LocalTime getStartTime() {
            return startTime;
        }

        public void setStartTime(LocalTime startTime) {
            this.startTime = startTime;
        }

        public LocalTime getEndTime() {
            return endTime;
        }

        public void setEndTime(LocalTime endTime) {
            this.endTime = endTime;
        }
    }

    public static class OtherWorkTime {
        private LocalDateTime date;
        private String type; // HOLIDAY, OVERTIME, MAINTENANCE
        private LocalTime startTime;
        private LocalTime endTime;

        public LocalDateTime getDate() {
            return date;
        }

        public void setDate(LocalDateTime date) {
            this.date = date;
        }

        public String getType() {
            return type;
        }

        public void setType(String type) {
            this.type = type;
        }

        public LocalTime getStartTime() {
            return startTime;
        }

        public void setStartTime(LocalTime startTime) {
            this.startTime = startTime;
        }

        public LocalTime getEndTime() {
            return endTime;
        }

        public void setEndTime(LocalTime endTime) {
            this.endTime = endTime;
        }
    }

    public static class Reservation {
        private String id; // UUID
        private LocalDateTime startDate;
        private LocalDateTime endDate;
        private String reason;
        private String createdBy;

        public String getId() {
            return id;
        }

        public void setId(String id) {
            this.id = id;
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

        public String getReason() {
            return reason;
        }

        public void setReason(String reason) {
            this.reason = reason;
        }

        public String getCreatedBy() {
            return createdBy;
        }

        public void setCreatedBy(String createdBy) {
            this.createdBy = createdBy;
        }
    }

    public enum MachineStatus {
        OPERATIONAL,
        MAINTENANCE,
        OFFLINE
    }

    public enum MachineProcessus {
        FORM,
        JOB,
        BOTH
    }

    public enum MachineProcessing {
        PRINTING,
        CUTTING,
        COATING,
        SEWING,
        PACKAGING
    }

    /**
     * Machine type as defined in Section 5.6 of the guide.
     */
    public enum MachineType {
        PRINT,
        ROLLS_COATING,
        CUTTING,
        SEWING,
        COATING_INLINE
    }

    // ===== Calculation Methods (Section 14) =====

    /**
     * Calculates how many minutes this machine needs for a given job.
     * Supports 4 speed formula types as defined in Section 14.
     *
     * @param qualityCode the quality code to look up speed config
     * @param width       item width in meters
     * @param height      item height in meters
     * @param pieces      number of pieces
     * @return time in minutes (minimum 1)
     */
    public double timeCapacity(String qualityCode, double width, double height, int pieces) {
        Speed speedConfig = getSpeedForQuality(qualityCode);
        if (speedConfig.getSpeed() == null || speedConfig.getSpeed() <= 0) {
            throw new IllegalStateException("Speed not configured for quality: " + qualityCode);
        }

        double efficiency = (speedConfig.getEfficiency() != null && speedConfig.getEfficiency() > 0)
                ? speedConfig.getEfficiency()
                : 1.0;
        double range = (speedConfig.getRange() != null && speedConfig.getRange() > 0)
                ? speedConfig.getRange()
                : 1.0;
        double spd = speedConfig.getSpeed();

        SpeedType type = speedConfig.getSpeedType() != null
                ? speedConfig.getSpeedType()
                : SpeedType.METER;

        double minutes = switch (type) {
            case SQUARE_METER_RANGE ->
                (width * height * pieces) / (range * efficiency);
            case PIECES_RANGE ->
                pieces / (range * efficiency);
            case METER ->
                (height * pieces) / (spd * efficiency);
            case METER_CIRCUMFERENCE ->
                ((2 * width + 2 * height) * pieces) / (spd * efficiency);
        };

        // Apply setup time
        if (setup != null && setup.getSetupTime() != null) {
            minutes += setup.getSetupTime();
        }
        return Math.max(1, minutes); // minimum 1 minute
    }

    /**
     * Backward-compatible overload (uses height=0, defaults to METER formula).
     */
    public double timeCapacity(String qualityCode, double width, int quantity) {
        return timeCapacity(qualityCode, width, 0, quantity);
    }

    /**
     * Calculates end date from a start date + duration in minutes,
     * respecting this machine's working hours schedule.
     */
    public LocalDateTime calculateEndDate(LocalDateTime start, double durationMinutes) {
        if (workTimes == null || workTimes.getRegular() == null || workTimes.getRegular().isEmpty()) {
            // No schedule defined → assume 24/7
            return start.plusMinutes((long) Math.ceil(durationMinutes));
        }

        LocalDateTime cursor = start;
        double remaining = durationMinutes;

        while (remaining > 0) {
            String dayName = cursor.getDayOfWeek().name();
            RegularWorkTime daySchedule = workTimes.getRegular().stream()
                    .filter(r -> r.getDayOfWeek().equalsIgnoreCase(dayName))
                    .findFirst()
                    .orElse(null);

            if (daySchedule == null) {
                // Not a working day → skip to next day
                cursor = cursor.plusDays(1).with(LocalTime.MIN);
                continue;
            }

            LocalTime workStart = daySchedule.getStartTime();
            LocalTime workEnd = daySchedule.getEndTime();
            LocalTime currentTime = cursor.toLocalTime();

            if (currentTime.isBefore(workStart)) {
                cursor = cursor.with(workStart);
                currentTime = workStart;
            }

            if (currentTime.isAfter(workEnd) || currentTime.equals(workEnd)) {
                cursor = cursor.plusDays(1).with(LocalTime.MIN);
                continue;
            }

            long availableMinutes = ChronoUnit.MINUTES.between(currentTime, workEnd);
            if (remaining <= availableMinutes) {
                cursor = cursor.plusMinutes((long) Math.ceil(remaining));
                remaining = 0;
            } else {
                remaining -= availableMinutes;
                cursor = cursor.plusDays(1).with(LocalTime.MIN);
            }
        }

        return cursor;
    }

    /**
     * Finds the next free slot on this machine starting from the given date.
     * Returns the start time of the first available slot of the given duration.
     */
    public LocalDateTime reserveDate(LocalDateTime from, double durationMinutes) {
        LocalDateTime candidate = from;

        if (reservations == null || reservations.isEmpty()) {
            return candidate;
        }

        // Sort reservations by start date
        List<Reservation> sorted = reservations.stream()
                .sorted((a, b) -> a.getStartDate().compareTo(b.getStartDate()))
                .toList();

        for (Reservation r : sorted) {
            LocalDateTime proposedEnd = calculateEndDate(candidate, durationMinutes);
            if (proposedEnd.isBefore(r.getStartDate()) || proposedEnd.equals(r.getStartDate())) {
                return candidate; // fits before this reservation
            }
            if (candidate.isBefore(r.getEndDate())) {
                candidate = r.getEndDate(); // move past this reservation
            }
        }

        return candidate;
    }
}
