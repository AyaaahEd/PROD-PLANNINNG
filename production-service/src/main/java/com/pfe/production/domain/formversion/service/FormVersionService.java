package com.pfe.production.domain.formversion.service;

import com.pfe.production.domain.formversion.dto.BulkCreateFormVersionRequest;
import com.pfe.production.domain.formversion.dto.BulkFormVersionResult;
import com.pfe.production.domain.formversion.dto.CreateFormVersionRequest;
import com.pfe.production.domain.formversion.dto.ChangeFormVersionStatusRequest;
import com.pfe.production.domain.formversion.dto.FormVersionResponse;
import com.pfe.production.domain.formversion.model.FormVersion;
import com.pfe.production.domain.formversion.repository.FormVersionRepository;

import com.pfe.production.shared.workflow.service.PlanningService;
import com.pfe.production.domain.form.model.Form;
import com.pfe.production.domain.form.repository.FormRepository;
import com.pfe.production.domain.orderitem.model.OrderItem;
import com.pfe.production.domain.orderitem.repository.OrderItemRepository;
import com.pfe.production.domain.job.service.JobService;
import com.pfe.production.domain.job.dto.CreateJobRequest;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import com.pfe.production.domain.formversion.dto.FormVersionPlanRequest;

@Service
public class FormVersionService {

    private static final Logger log = LoggerFactory.getLogger(FormVersionService.class);

    private final FormVersionRepository formVersionRepository;
    private final FormRepository formRepository;
    private final OrderItemRepository orderItemRepository;
    private final PlanningService planningService;
    private final JobService jobService;

    public FormVersionService(FormVersionRepository formVersionRepository, 
            FormRepository formRepository,
            OrderItemRepository orderItemRepository,
            PlanningService planningService,
            JobService jobService) {
        this.formVersionRepository = formVersionRepository;
        this.formRepository = formRepository;
        this.orderItemRepository = orderItemRepository;
        this.planningService = planningService;
        this.jobService = jobService;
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
        version.setState(request.state());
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
        
        // Sync state with planning status if provided
        if (version.getState() == null && version.getPlanning() != null && version.getPlanning().getStatus() != null) {
            try {
                version.setState(FormVersion.FormVersionState.valueOf(version.getPlanning().getStatus()));
            } catch (Exception e) {
                log.warn("Invalid planning status: {}, defaulting to WAITING_FOR_MANUFACTURING", version.getPlanning().getStatus());
            }
        }

        if (version.getState() == null) {
            version.setState(FormVersion.FormVersionState.WAITING_FOR_MANUFACTURING);
        }
        if (version.getDeleted() == null) {
            version.setDeleted(false);
        }

        FormVersion saved = formVersionRepository.save(version);

        // 5. Create Automated Job
        createAutomatedJob(saved);

        // 6. Update parent Form state
        try {
            Form.FormState newFormState = Form.FormState.valueOf(saved.getState().name());
            form.setState(newFormState);
            form.setDeleted(true); // Auto-delete form when planned
            form.setUpdatedAt(LocalDateTime.now());
            formRepository.save(form);
        } catch (Exception e) {
            // Log error but don't fail the whole transaction if form state update is not critical
            // though in our case it is important for the UI
        }

        return saved;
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
    public void changeStatus(ChangeFormVersionStatusRequest request) {
        FormVersion.FormVersionState newState;
        try {
            newState = FormVersion.FormVersionState.valueOf(request.getStatus());
        } catch (Exception e) {
            throw new IllegalArgumentException("Invalid status: " + request.getStatus());
        }

        for (String formVersionId : request.getFormVersionIds()) {
            FormVersion formVersion = formVersionRepository.findById(formVersionId)
                    .orElseThrow(() -> new IllegalArgumentException("FormVersion not found: " + formVersionId));

            formVersion.setState(newState);
            formVersion.setUpdatedAt(LocalDateTime.now());
            formVersionRepository.save(formVersion);
        }
    }

    @Transactional
    public void deleteVersion(String id) {
        FormVersion version = formVersionRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("FormVersion not found: " + id));

        version.setDeleted(true);
        version.setUpdatedAt(LocalDateTime.now());
        formVersionRepository.save(version);

        // Update parent Form state to make it reappear in the Forms list
        if (version.getFormId() != null) {
            formRepository.findById(version.getFormId()).ifPresent(form -> {
                form.setState(null);
                form.setDeleted(false); // Restore form when version is deleted
                form.setUpdatedAt(LocalDateTime.now());
                formRepository.save(form);
                log.info("Parent Form {} state reset to NULL after version deletion", form.getFormNumber());
            });
        }
    }

    public FormVersionResponse mapToResponse(FormVersion version) {
        Form form = formRepository.findById(version.getFormId()).orElse(null);
        OrderItem orderItem = null;
        if (form != null && form.getOrderItemIds() != null && !form.getOrderItemIds().isEmpty()) {
            orderItem = orderItemRepository.findById(form.getOrderItemIds().get(0)).orElse(null);
        }
        return FormVersionResponse.fromEntity(version, form, orderItem);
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

                // ── 2. Guard & Update existing version ────────────────────
                Optional<FormVersion> activeVersionOpt = formVersionRepository
                        .findByFormId(formId)
                        .stream()
                        .filter(v -> !Boolean.TRUE.equals(v.getDeleted())
                                && (v.getState() == FormVersion.FormVersionState.IN_PROGRESS
                                        || v.getState() == FormVersion.FormVersionState.WAITING_FOR_MANUFACTURING))
                        .findFirst();

                if (activeVersionOpt.isPresent() && activeVersionOpt.get().getState() == FormVersion.FormVersionState.IN_PROGRESS) {
                    errors.add(new BulkFormVersionResult.FormVersionError(
                            formId,
                            form.getFormNumber(),
                            "Une version (EN_COURS) de production existe déjà pour ce formulaire"));
                                   continue;
                }

                FormVersion version = activeVersionOpt.orElseGet(() -> {
                    FormVersion v = new FormVersion();
                    long count = formVersionRepository.countByFormId(formId);
                    v.setVersionNumber((int) count + 1);
                    return v;
                });

                // ── 3. Resolve planned quantity ──────────────────────────────
                int qty = (request.plannedQuantity() != null && request.plannedQuantity() > 0)
                        ? request.plannedQuantity()
                        : (form.getRepetition() != null && form.getRepetition() > 0 ? form.getRepetition() : 1);

                // ── 4. Build planning block (if start date provided) ─────────
                FormVersion.Planning planning = null;
                LocalDateTime versionEnd = null;

                if (nextStart != null) {
                    versionEnd = calculateEndDate(nextStart, form.getCapacityTime(), qty);
                    
                    if (versionEnd.isEqual(nextStart)) {
                        versionEnd = nextStart.plusMinutes(30);
                    }

                    if (request.machineId() != null) {
                        final LocalDateTime currentNextStart = nextStart;
                        final LocalDateTime currentVersionEnd = versionEnd;

                        long overlappingCount = formVersionRepository.countOverlappingPlanning(
                                request.machineId(), currentNextStart, currentVersionEnd);
                        
                        if (overlappingCount > 0) {
                            nextStart = findNextAvailableSlot(request.machineId(), nextStart, versionEnd);
                            versionEnd = calculateEndDate(nextStart, form.getCapacityTime(), qty);
                            if (versionEnd.isEqual(nextStart)) versionEnd = nextStart.plusMinutes(30);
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

                // ── 5. Create or Update version ────────────────────────────────────────
                version.setFormId(formId);
                version.setFormNumber(form.getFormNumber());
                version.setQuality(form.getQuality());
                version.setHasBorder(form.getHasBorder());
                version.setPlanning(planning);
                version.setRepetition(qty);

                FormVersion.FormVersionState targetState = (request.targetState() != null)
                        ? request.targetState()
                        : FormVersion.FormVersionState.WAITING_FOR_MANUFACTURING;
                version.setState(targetState);
                version.setDeleted(false);
                
                if (version.getCreatedAt() == null) {
                    version.setCreatedAt(LocalDateTime.now());
                }
                version.setUpdatedAt(LocalDateTime.now());

                FormVersion saved = formVersionRepository.save(version);
                created.add(mapToResponse(saved));

                // ── 5b. Update parent Form state ─────────────────────────────
                Form.FormState newFormState = Form.FormState.valueOf(targetState.name());
                form.setState(newFormState);
                form.setDeleted(true); // Auto-delete form when planned
                form.setUpdatedAt(LocalDateTime.now());
                formRepository.save(form);

                // ── 5c. Create Automated Job ─────────────────────────────
                createAutomatedJob(saved);

                log.info("[Bulk] FormVersion traitée — form={} version={} state={} start={} end={}",
                        form.getFormNumber(), version.getVersionNumber(), targetState, nextStart, versionEnd);

                // ── 6. Advance sliding window ────────────────────────────────
                if (versionEnd != null) {
                    nextStart = versionEnd; 
                }

            } catch (IllegalArgumentException ex) {
                log.warn("[Bulk] Formulaire {} ignoré : {}", formId, ex.getMessage());
                errors.add(new BulkFormVersionResult.FormVersionError(formId, formId, ex.getMessage()));
            }
        }

        // ── 7. Apply Automatic Shift Logic (Ripple Effect) ──────────────────
        if (request.machineId() != null) {
            planningService.applyAutomaticShiftLogic(request.machineId());
        }

        return BulkFormVersionResult.of(created, errors);
    }

    @Transactional
    public FormVersion planVersion(String id, FormVersionPlanRequest request) {
        FormVersion version = formVersionRepository.findById(id)
                .filter(v -> !Boolean.TRUE.equals(v.getDeleted()))
                .orElseThrow(() -> new IllegalArgumentException("FormVersion not found: " + id));

        // 1. Initialize Planning aggregate
        FormVersion.Planning planning = version.getPlanning();
        if (planning == null) {
            planning = new FormVersion.Planning();
            version.setPlanning(planning);
        }
        planning.setMachineId(request.machineId());
        planning.setMachineName(request.machineName());
        planning.setMachineLocation(request.machineLocation());
        planning.setStartDate(request.startDate());
        planning.setStatus("PLANNED");

        // 2. Resolve parameters or use defaults from form/version
        String quality = request.quality() != null ? request.quality() : version.getQuality();
        boolean hasBorder = request.hasBorder();
        
        // Resolve dimensions and qty
        Form form = formRepository.findById(version.getFormId()).orElse(null);
        double width = request.width() != null ? request.width() : (form != null && form.getSize() != null ? form.getSize().getWidth() : 0);
        double height = request.height() != null ? request.height() : (form != null && form.getSize() != null ? form.getSize().getHeight() : 0);
        int pieces = request.pieces() != null ? request.pieces() : (version.getRepetition() != null ? version.getRepetition() : 1);

        // Save the version with the requested planning fields first, as PlanningService 
        // will fetch it again by ID from MongoDB (which lacks a first-level cache).
        formVersionRepository.save(version);

        // 3. Trigger Detailed Planning Pipeline (Step Calculation + Reservations)
        FormVersion plannedVersion = planningService.planFormVersion(id, quality, hasBorder, width, height, pieces);

        // 4. Finally, apply Ripple Shift (Cascade Shift) logic to handle machine conflicts
        planningService.applyAutomaticShiftLogic(request.machineId());

        return plannedVersion;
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

    /**
     * Automatically creates a production job for a given form version.
     */
    private void createAutomatedJob(FormVersion version) {
        try {
            Form form = formRepository.findById(version.getFormId()).orElse(null);
            if (form == null) {
                log.warn("Cannot create automated job: Form not found for version {}", version.getId());
                return;
            }

            String orderItemId = null;
            String orderItemNumber = null;

            if (form.getOrderItemIds() != null && !form.getOrderItemIds().isEmpty()) {
                orderItemId = form.getOrderItemIds().get(0);
                OrderItem orderItem = orderItemRepository.findById(orderItemId).orElse(null);
                if (orderItem != null) {
                    orderItemNumber = orderItem.getItemId();
                }
            }

            // Fallback if no order item linked to form yet
            if (orderItemId == null) {
                log.warn("FormVersion {} has no linked OrderItem in parent Form. Job will be created without order linkage.", version.getId());
            }

            int quantity = (version.getPlanning() != null && version.getPlanning().getPlannedQuantity() != null)
                    ? version.getPlanning().getPlannedQuantity()
                    : (version.getRepetition() != null ? version.getRepetition() : 1);

            CreateJobRequest jobRequest = new CreateJobRequest(
                    orderItemId,
                    orderItemNumber,
                    version.getId(),
                    quantity,
                    false, // reprint
                    version.getGroupedId(),
                    null // jobPaletteId
            );

            jobService.createJob(jobRequest);
            log.info("Automated job created successfully for FormVersion {}", version.getId());
        } catch (Exception e) {
            log.error("Failed to create automated job for FormVersion {}: {}", version.getId(), e.getMessage());
        }
    }
}


