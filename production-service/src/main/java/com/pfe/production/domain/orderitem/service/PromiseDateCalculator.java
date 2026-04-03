package com.pfe.production.domain.orderitem.service;

import com.pfe.production.domain.machine.model.Machine;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Set;

/**
 * Calculates the promise available date for an OrderItem
 * based on quality code, border, and working calendar.
 *
 * Algorithm (Section 17):
 * 
 * <pre>
 * 1. Extract quality code and border from configurations
 * 2. Look up quality-border → N working days
 * 3. Start from planned date + 1 day
 * 4. Walk forward day by day:
 *    a. Check OtherWorkTimes first (holidays → skip)
 *    b. Check RegularWorkTimes (is this weekday a work day? → count)
 *    c. Non-working days are skipped
 * 5. After N working days → that's the promise date
 * </pre>
 */
@Component
public class PromiseDateCalculator {

    private static final Logger log = LoggerFactory.getLogger(PromiseDateCalculator.class);

    /**
     * Estimated production days by quality code + border.
     * Key format: "qualityCode:border" or "qualityCode:*" for any border.
     */
    private static final Map<String, Integer> PRODUCTION_DAYS = Map.ofEntries(
            // Patio
            Map.entry("0600:false", 7),
            Map.entry("0600:true", 5),
            // Velvet
            Map.entry("0700:*", 3),
            Map.entry("0701:*", 3),
            // Volta
            Map.entry("0705:*", 3),
            // Viva
            Map.entry("0499:*", 9),
            Map.entry("0500:*", 9),
            // Prestige Vilt
            Map.entry("1001:true", 7),
            Map.entry("1001:false", 9),
            // Elegance Rubbermix
            Map.entry("1002:true", 7),
            Map.entry("1002:false", 9),
            // Globossoft / Jewel
            Map.entry("0411:true", 7),
            Map.entry("0411:false", 9),
            // Country
            Map.entry("0334:*", 9),
            // Pearl
            Map.entry("0201:*", 5),
            // Melody
            Map.entry("0413:*", 5));

    private static final int DEFAULT_PRODUCTION_DAYS = 6;

    /**
     * Holiday types that cause a day to be skipped.
     */
    private static final Set<String> SKIP_TYPES = Set.of("HOLIDAY", "MAINTENANCE");

    /**
     * Calculates the promise available date for an order item.
     *
     * @param qualityCode  the quality code from configurations
     * @param hasBorder    whether the item has a border
     * @param plannedDate  the date the item was planned (start counting from day
     *                     after)
     * @param regularTimes regular weekly work schedule (may be null for 24/7)
     * @param otherTimes   holidays and special dates (may be null)
     * @return the calculated promise date
     */
    public LocalDateTime calculate(String qualityCode,
            boolean hasBorder,
            LocalDateTime plannedDate,
            List<Machine.RegularWorkTime> regularTimes,
            List<Machine.OtherWorkTime> otherTimes) {

        int workingDays = lookupProductionDays(qualityCode, hasBorder);
        log.info("Promise date: quality={}, border={}, workingDays={}",
                qualityCode, hasBorder, workingDays);

        // Start from planned date + 1 day
        LocalDate cursor = plannedDate.toLocalDate().plusDays(1);
        int counted = 0;

        // Safety: max 365 days to prevent infinite loop
        int maxIterations = 365;
        int iterations = 0;

        while (counted < workingDays && iterations < maxIterations) {
            iterations++;

            // Step 4a: Check OtherWorkTimes (holidays/special)
            if (isHoliday(cursor, otherTimes)) {
                cursor = cursor.plusDays(1);
                continue;
            }

            // Step 4b: Check RegularWorkTimes (is this weekday a work day?)
            if (isWorkingDay(cursor, regularTimes)) {
                counted++;
            }
            // Step 4c: Non-working days are skipped (we just advance)

            if (counted < workingDays) {
                cursor = cursor.plusDays(1);
            }
        }

        LocalDateTime promiseDate = cursor.atStartOfDay();
        log.info("Promise date calculated: {} (after {} working days from {})",
                promiseDate, workingDays, plannedDate);
        return promiseDate;
    }

    /**
     * Looks up the number of production working days for a quality + border
     * combination.
     */
    public int lookupProductionDays(String qualityCode, boolean hasBorder) {
        // Try exact match first: "code:true" or "code:false"
        String exactKey = qualityCode + ":" + hasBorder;
        Integer days = PRODUCTION_DAYS.get(exactKey);
        if (days != null)
            return days;

        // Try wildcard: "code:*"
        String wildcardKey = qualityCode + ":*";
        days = PRODUCTION_DAYS.get(wildcardKey);
        if (days != null)
            return days;

        return DEFAULT_PRODUCTION_DAYS;
    }

    /**
     * Checks if a date falls on a holiday or maintenance day.
     */
    private boolean isHoliday(LocalDate date, List<Machine.OtherWorkTime> otherTimes) {
        if (otherTimes == null || otherTimes.isEmpty())
            return false;

        return otherTimes.stream()
                .filter(owt -> owt.getDate() != null)
                .filter(owt -> owt.getDate().toLocalDate().equals(date))
                .anyMatch(owt -> SKIP_TYPES.contains(owt.getType()));
    }

    /**
     * Checks if a date is a regular working day (weekday exists in schedule).
     * If no schedule is defined, assumes Mon-Fri are working days.
     */
    private boolean isWorkingDay(LocalDate date, List<Machine.RegularWorkTime> regularTimes) {
        if (regularTimes == null || regularTimes.isEmpty()) {
            // No schedule → default Mon-Fri
            int dow = date.getDayOfWeek().getValue();
            return dow >= 1 && dow <= 5;
        }

        String dayName = date.getDayOfWeek().name();
        return regularTimes.stream()
                .anyMatch(rwt -> rwt.getDayOfWeek().equalsIgnoreCase(dayName));
    }
}


