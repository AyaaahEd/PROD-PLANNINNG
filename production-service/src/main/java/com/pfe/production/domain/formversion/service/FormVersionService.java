package com.pfe.production.domain.formversion.service;

import com.pfe.production.domain.formversion.dto.BulkCreateFormVersionRequest;
import com.pfe.production.domain.formversion.dto.BulkFormVersionResult;
import com.pfe.production.domain.formversion.dto.CreateFormVersionRequest;
import com.pfe.production.domain.formversion.dto.FormVersionResponse;
import com.pfe.production.domain.formversion.model.FormVersion;
import com.pfe.production.domain.formversion.repository.FormVersionRepository;

import com.pfe.production.domain.form.model.Form;
import com.pfe.production.domain.form.repository.FormRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
public class FormVersionService {

    private static final Logger log = LoggerFactory.getLogger(FormVersionService.class);

    private final FormVersionRepository formVersionRepository;
    private final FormRepository formRepository;

    public FormVersionService(FormVersionRepository formVersionRepository, FormRepository formRepository) {
        this.formVersionRepository = formVersionRepository;
        this.formRepository = formRepository;
    }

    @Transactional
    public FormVersion createVersion(CreateFormVersionRequest request) {
        // 1. Validate Form Exists
        Form form = formRepository.findById(request.formId())
                .filter(f -> !Boolean.TRUE.equals(f.getDeleted()))
                .orElseThrow(() -> new IllegalArgumentException(
                        "Form not found or deleted with id: " + request.formId()));

        FormVersion version = new FormVersion();
        version.setFormId(request.formId());
        version.setPlanning(request.planning());
        version.setRollsOutIds(request.rollsOutIds());

        version.setFormNumber(form.getFormNumber());
        version.setQuality(form.getQuality());
        version.setHasBorder(form.getHasBorder());

        // 2. Planning Logic & Validation
        if (version.getPlanning() != null) {
            // Validate Start Date
            if (version.getPlanning().getStartDate() != null
                    && version.getPlanning().getStartDate().isBefore(LocalDateTime.now())) {
                // Warning: In strict systems this throws, but for dev/testing sometimes we
                // allow past dates.
            }

            // Calculate End Date
            if (version.getPlanning().getStartDate() != null && version.getPlanning().getPlannedQuantity() != null) {
                LocalDateTime endDate = calculateEndDate(
                        version.getPlanning().getStartDate(),
                        form.getCapacityTime(),
                        version.getPlanning().getPlannedQuantity());
                version.getPlanning().setEndDate(endDate);
            }

            // Verify Machine Availability
            if (version.getPlanning().getMachineId() != null
                    && version.getPlanning().getStartDate() != null
                    && version.getPlanning().getEndDate() != null) {
                if (!isMachineAvailable(version.getPlanning().getMachineId(),
                        version.getPlanning().getStartDate(),
                        version.getPlanning().getEndDate())) {
                    throw new IllegalArgumentException("Machine is not available for the selected period.");
                }
            }
        }

        // 3. Generate Version Number
        long existingVersionsCount = formVersionRepository.countByFormId(version.getFormId());
        version.setVersionNumber((int) existingVersionsCount + 1);

        // 4. Set Defaults
        version.setCreatedAt(LocalDateTime.now());
        version.setUpdatedAt(LocalDateTime.now());
        if (version.getState() == null) {
            version.setState(FormVersion.FormVersionState.WAITING_FOR_MANUFACTURING);
        }
        if (version.getDeleted() == null) {
            version.setDeleted(false);
        }

        return formVersionRepository.save(version);
    }

    public void transitionToProduction(String versionId) {
        FormVersion version = getVersionById(versionId)
                .orElseThrow(() -> new IllegalArgumentException("Version not found: " + versionId));

        // Use domain behavior method instead of manual state check
        version.startProduction();
        formVersionRepository.save(version);
    }

    public List<FormVersion> getVersionsByFormId(String formId) {
        return formVersionRepository.findByFormId(formId);
    }

    public List<FormVersion> getAllVersions() {
        return formVersionRepository.findAllByDeletedFalseOrderByCreatedAtDesc();
    }

    public Optional<FormVersion> getVersionById(String id) {
        return formVersionRepository.findById(id)
                .filter(v -> !Boolean.TRUE.equals(v.getDeleted()));
    }

    private LocalDateTime calculateEndDate(LocalDateTime start, Form.CapacityTime capacity, int quantity) {
        if (capacity == null)
            return start;

        int printingTime = capacity.getPrintingTime() != null ? capacity.getPrintingTime() : 0;
        int coatingTime = capacity.getCoatingTime() != null ? capacity.getCoatingTime() : 0;

        // Formula: (printingTime + coatingTime) * quantity (assuming minutes)
        int totalMinutes = (printingTime + coatingTime) * quantity;
        return start.plusMinutes(totalMinutes);
    }

    private boolean isMachineAvailable(String machineId, LocalDateTime start, LocalDateTime end) {
        return formVersionRepository.countOverlappingPlanning(machineId, start, end) == 0;
    }

    @Transactional
    public FormVersion updateState(String id, FormVersion.FormVersionState newState) {
        FormVersion version = formVersionRepository.findById(id)
                .filter(v -> !Boolean.TRUE.equals(v.getDeleted()))
                .orElseThrow(() -> new IllegalArgumentException("FormVersion not found: " + id));

        version.setState(newState);
        version.setUpdatedAt(LocalDateTime.now());
        return formVersionRepository.save(version);
    }

    @Transactional
    public void deleteVersion(String id) {
        FormVersion version = formVersionRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("FormVersion not found: " + id));

        version.setDeleted(true);
        version.setUpdatedAt(LocalDateTime.now());
        formVersionRepository.save(version);
    }

    // ─────────────────────────────────────────────────────────────────────────
    // Bulk Planning
    // ─────────────────────────────────────────────────────────────────────────

    /**
     * Creates a {@link FormVersion} for each of the requested form IDs.
     *
     * <p>Planning logic:
     * <ol>
     *   <li>All versions share the same machine (if provided).</li>
     *   <li>The first version starts at {@code request.startDate()}.</li>
     *   <li>Each subsequent version starts right after the previous one ends,
     *       so no two versions overlap on the same machine.</li>
     *   <li>The duration per version is computed from the form's
     *       {@code capacityTime × plannedQuantity} (minutes).</li>
     *   <li>Forms that do not exist, are deleted, or already have an active
     *       version in progress are skipped and recorded as errors.</li>
     * </ol>
     *
     * @param request the bulk planning parameters
     * @return a {@link BulkFormVersionResult} with created versions and errors
     */
    @Transactional
    public BulkFormVersionResult bulkCreateVersions(BulkCreateFormVersionRequest request) {

        List<FormVersionResponse> created = new ArrayList<>();
        List<BulkFormVersionResult.FormVersionError> errors = new ArrayList<>();

        // Sliding window: next version starts when the previous one ends
        LocalDateTime nextStart = request.startDate();

        for (String formId : request.formIds()) {

            try {
                // ── 1. Load & validate form ──────────────────────────────────
                Form form = formRepository.findById(formId)
                        .filter(f -> !Boolean.TRUE.equals(f.getDeleted()))
                        .orElseThrow(() -> new IllegalArgumentException(
                                "Formulaire introuvable ou supprimé : " + formId));

                // ── 2. Guard: no duplicate active version ────────────────────
                boolean alreadyActive = formVersionRepository
                        .findByFormId(formId)
                        .stream()
                        .anyMatch(v -> !Boolean.TRUE.equals(v.getDeleted())
                                && (v.getState() == FormVersion.FormVersionState.IN_PROGRESS
                                        || v.getState() == FormVersion.FormVersionState.WAITING_FOR_MANUFACTURING));

                if (alreadyActive) {
                    errors.add(new BulkFormVersionResult.FormVersionError(
                            formId,
                            form.getFormNumber(),
                            "Une version active (EN_ATTENTE ou EN_COURS) existe déjà pour ce formulaire"));
                    continue;
                }

                // ── 3. Resolve planned quantity ──────────────────────────────
                int qty = (request.plannedQuantity() != null && request.plannedQuantity() > 0)
                        ? request.plannedQuantity()
                        : (form.getRepetition() != null ? form.getRepetition() : 1);

                // ── 4. Build planning block (if start date provided) ─────────
                FormVersion.Planning planning = null;
                LocalDateTime versionEnd = null;

                if (nextStart != null) {
                    versionEnd = calculateEndDate(nextStart, form.getCapacityTime(), qty);

                    // Availability check (skip if no machine assigned)
                    if (request.machineId() != null) {
                        long overlappingCount = formVersionRepository
                                .countOverlappingPlanning(request.machineId(), nextStart, versionEnd);
                        if (overlappingCount > 0) {
                            // Bump start to existing end and recalculate
                            log.warn("[Bulk] Conflit machine {} pour form {} — {} chevauchement(s) trouvé(s)",
                                    request.machineId(), formId, overlappingCount);
                            // Find latest conflicting end and shift
                            nextStart = findNextAvailableSlot(request.machineId(), nextStart, versionEnd);
                            versionEnd = calculateEndDate(nextStart, form.getCapacityTime(), qty);
                        }
                    }

                    planning = new FormVersion.Planning();
                    planning.setMachineId(request.machineId());
                    planning.setMachineName(request.machineName());
                    planning.setMachineLocation(request.machineLocation());
                    planning.setStartDate(nextStart);
                    planning.setEndDate(versionEnd);
                    planning.setPlannedQuantity(qty);
                    planning.setStatus("PLANNED");
                }

                // ── 5. Create version ────────────────────────────────────────
                FormVersion version = new FormVersion();
                version.setFormId(formId);
                version.setFormNumber(form.getFormNumber());
                version.setQuality(form.getQuality());
                version.setHasBorder(form.getHasBorder());
                version.setPlanning(planning);
                version.setRepetition(form.getRepetition());

                long count = formVersionRepository.countByFormId(formId);
                version.setVersionNumber((int) count + 1);

                FormVersion.FormVersionState targetState = (request.targetState() != null)
                        ? request.targetState()
                        : FormVersion.FormVersionState.WAITING_FOR_MANUFACTURING;
                version.setState(targetState);
                version.setDeleted(false);
                version.setCreatedAt(LocalDateTime.now());
                version.setUpdatedAt(LocalDateTime.now());

                FormVersion saved = formVersionRepository.save(version);
                created.add(FormVersionResponse.fromEntity(saved));

                // ── 5b. Update parent Form state ─────────────────────────────
                Form.FormState newFormState = Form.FormState.valueOf(targetState.name());
                form.setState(newFormState);
                form.setUpdatedAt(LocalDateTime.now());
                formRepository.save(form);

                log.info("[Bulk] FormVersion créée — form={} version={} state={} start={} end={}",
                        form.getFormNumber(), version.getVersionNumber(), targetState, nextStart, versionEnd);

                // ── 6. Advance sliding window ────────────────────────────────
                if (versionEnd != null) {
                    nextStart = versionEnd; // next form starts right after
                }

            } catch (IllegalArgumentException ex) {
                log.warn("[Bulk] Formulaire {} ignoré : {}", formId, ex.getMessage());
                errors.add(new BulkFormVersionResult.FormVersionError(formId, formId, ex.getMessage()));
            }
        }

        return BulkFormVersionResult.of(created, errors);
    }

    /**
     * Finds the next available start slot for a machine after any existing
     * overlapping FormVersion ends.
     */
    private LocalDateTime findNextAvailableSlot(String machineId,
                                                LocalDateTime wantedStart,
                                                LocalDateTime wantedEnd) {
        // Load all non-deleted versions on this machine that overlap the window
        List<FormVersion> conflicts = formVersionRepository.findAll().stream()
                .filter(v -> !Boolean.TRUE.equals(v.getDeleted()))
                .filter(v -> v.getPlanning() != null
                        && machineId.equals(v.getPlanning().getMachineId())
                        && v.getPlanning().getStartDate() != null
                        && v.getPlanning().getEndDate() != null)
                .filter(v -> v.getPlanning().getStartDate().isBefore(wantedEnd)
                        && v.getPlanning().getEndDate().isAfter(wantedStart))
                .toList();

        LocalDateTime latestEnd = conflicts.stream()
                .map(v -> v.getPlanning().getEndDate())
                .max(LocalDateTime::compareTo)
                .orElse(wantedEnd);

        return latestEnd;
    }
}


