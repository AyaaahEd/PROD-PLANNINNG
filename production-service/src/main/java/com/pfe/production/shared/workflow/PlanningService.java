package com.pfe.production.shared.workflow;

import com.pfe.production.domain.formversion.model.FormVersion;
import com.pfe.production.domain.formversion.repository.FormVersionRepository;
import com.pfe.production.domain.machine.model.Machine;
import com.pfe.production.domain.machine.repository.MachineRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

/**
 * Orchestrates the 3-step planning algorithm from Section 14.
 *
 * <pre>
 * Step 1: CALCULATE TIME NEEDED → machine.timeCapacity(...)
 * Step 2: FIND AVAILABLE SLOT   → machine.reserveDate(...)
 * Step 3: BUILD STEP TRACKING   → stepBuilder.buildFormVersionSteps(...)
 * </pre>
 */
@Service
public class PlanningService {

    private static final Logger log = LoggerFactory.getLogger(PlanningService.class);

    private final MachineRepository machineRepository;
    private final FormVersionRepository formVersionRepository;
    private final StepBuilder stepBuilder;

    public PlanningService(MachineRepository machineRepository,
            FormVersionRepository formVersionRepository,
            StepBuilder stepBuilder) {
        this.machineRepository = machineRepository;
        this.formVersionRepository = formVersionRepository;
        this.stepBuilder = stepBuilder;
    }

    /**
     * Plans a FormVersion on its assigned machine(s).
     * Implements the full planning pipeline from Section 14.
     *
     * @param versionId the FormVersion to plan
     * @param quality   quality code for workflow/speed lookup
     * @param hasBorder whether the product has a border
     * @param width     product width in meters
     * @param height    product height in meters
     * @param pieces    number of pieces to produce
     * @return the updated FormVersion with planning dates and step tracking
     */
    @Transactional
    public FormVersion planFormVersion(String versionId,
            String quality,
            boolean hasBorder,
            double width,
            double height,
            int pieces) {

        FormVersion version = formVersionRepository.findById(versionId)
                .filter(v -> !Boolean.TRUE.equals(v.getDeleted()))
                .orElseThrow(() -> new IllegalArgumentException("FormVersion not found: " + versionId));

        // Step 3: Build step tracking from workflow config
        List<FormVersion.StepTracking> steps = stepBuilder.buildFormVersionSteps(quality, hasBorder);
        version.setStepTracking(steps);

        // For each step with a machineId, calculate time and reserve slot
        LocalDateTime cursor = version.getPlanning() != null && version.getPlanning().getStartDate() != null
                ? version.getPlanning().getStartDate()
                : LocalDateTime.now();

        for (FormVersion.StepTracking step : steps) {
            if (step.getMachineId() == null) {
                continue;
            }

            Machine machine = machineRepository.findById(step.getMachineId())
                    .filter(m -> !Boolean.TRUE.equals(m.getDeleted()))
                    .orElse(null);

            if (machine == null) {
                log.warn("Machine not found for step {}: {}", step.getStepName(), step.getMachineId());
                continue;
            }

            // Step 1: Calculate time needed
            double timeNeeded = machine.timeCapacity(quality, width, height, pieces);
            log.info("Step '{}' on machine '{}': {} minutes needed",
                    step.getStepName(), machine.getName(), timeNeeded);

            // Step 2: Find available slot
            LocalDateTime slotStart = machine.reserveDate(cursor, timeNeeded);
            LocalDateTime slotEnd = machine.calculateEndDate(slotStart, timeNeeded);

            step.setExpectedStart(slotStart);
            step.setExpectedEnd(slotEnd);

            log.info("Step '{}' scheduled: {} → {}",
                    step.getStepName(), slotStart, slotEnd);

            // Next step starts after this one ends
            cursor = slotEnd;
        }

        // Update planning dates on the FormVersion
        if (version.getPlanning() != null && !steps.isEmpty()) {
            FormVersion.StepTracking firstStep = steps.get(0);
            FormVersion.StepTracking lastStep = steps.get(steps.size() - 1);

            if (firstStep.getExpectedStart() != null) {
                version.getPlanning().setStartDate(firstStep.getExpectedStart());
            }
            if (lastStep.getExpectedEnd() != null) {
                version.getPlanning().setEndDate(lastStep.getExpectedEnd());
            }
        }

        // Set state to PLANNED
        version.setState(FormVersion.FormVersionState.PLANNED);
        version.setUpdatedAt(LocalDateTime.now());

        FormVersion saved = formVersionRepository.save(version);
        log.info("FormVersion {} planned successfully with {} steps", versionId, steps.size());
        return saved;
    }

    /**
     * Replans all FormVersions assigned to a specific machine.
     * Called when a machine's schedule or speed changes (via
     * UpdateMachineProcessManager).
     *
     * @param machineId the machine whose FormVersions need replanning
     */
    @Transactional
    public void replanForMachine(String machineId) {
        log.info("Replanning all FormVersions for machine: {}", machineId);

        List<FormVersion> versions = formVersionRepository.findAll().stream()
                .filter(v -> !Boolean.TRUE.equals(v.getDeleted()))
                .filter(v -> v.getStepTracking() != null && v.getStepTracking().stream()
                        .anyMatch(s -> machineId.equals(s.getMachineId())))
                .filter(v -> v.getState() == FormVersion.FormVersionState.PLANNED
                        || v.getState() == FormVersion.FormVersionState.WAITING_FOR_MANUFACTURING)
                .toList();

        log.info("Found {} FormVersions to replan for machine {}", versions.size(), machineId);

        for (FormVersion version : versions) {
            try {
                recalculateStepScheduling(version, machineId);
                formVersionRepository.save(version);
                log.info("Replanned FormVersion: {}", version.getId());
            } catch (Exception e) {
                log.error("Failed to replan FormVersion {}: {}", version.getId(), e.getMessage(), e);
            }
        }
    }

    /**
     * Recalculates step scheduling for a specific machine within a FormVersion.
     */
    private void recalculateStepScheduling(FormVersion version, String machineId) {
        if (version.getStepTracking() == null)
            return;

        Machine machine = machineRepository.findById(machineId)
                .filter(m -> !Boolean.TRUE.equals(m.getDeleted()))
                .orElseThrow(() -> new IllegalArgumentException("Machine not found: " + machineId));

        for (FormVersion.StepTracking step : version.getStepTracking()) {
            if (!machineId.equals(step.getMachineId()) || step.getExpectedStart() == null) {
                continue;
            }

            LocalDateTime newStart = machine.reserveDate(step.getExpectedStart(), 1);

            if (!newStart.equals(step.getExpectedStart())) {
                log.info("Step '{}' on machine '{}' moved from {} to {}",
                        step.getStepName(), machine.getName(), step.getExpectedStart(), newStart);
                step.setExpectedStart(newStart);
            }
        }
    }
}

