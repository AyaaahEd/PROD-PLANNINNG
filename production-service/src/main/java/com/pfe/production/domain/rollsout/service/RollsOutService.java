package com.pfe.production.domain.rollsout.service;

import com.pfe.production.domain.rollsout.dto.CreateRollsOutRequest;
import com.pfe.production.domain.rollsout.dto.CreateRollsOutCommandRequest;
import com.pfe.production.domain.rollsout.dto.ChangeRollsOutStatusRequest;

import com.pfe.production.domain.audit.service.AuditLogService;
import com.pfe.production.domain.job.model.Job;
import com.pfe.production.domain.job.service.JobService;
import com.pfe.production.domain.job.repository.JobRepository;

import com.pfe.production.domain.form.repository.FormRepository;
import com.pfe.production.domain.form.model.Form;
import com.pfe.production.domain.formversion.model.FormVersion;
import com.pfe.production.domain.formversion.repository.FormVersionRepository;
import com.pfe.production.domain.rollsout.model.RollsOut;
import com.pfe.production.domain.rollsout.model.RollsOut.RollsOutState;
import com.pfe.production.domain.rollsout.model.Section;
import com.pfe.production.domain.rollsout.model.Size;
import com.pfe.production.domain.rollsout.repository.RollsOutRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
public class RollsOutService {

    private final RollsOutRepository rollsOutRepository;
    private final AuditLogService auditLogService;
    private final JobRepository jobRepository;
    private final JobService jobService;
    private final RollsOutPdfService pdfService;
    private final FormVersionRepository formVersionRepository;
    private final FormRepository formRepository;
    private final RollsOutPrintPdf rollsOutPrintPdf;

    public RollsOutService(RollsOutRepository rollsOutRepository, AuditLogService auditLogService,
            JobRepository jobRepository, JobService jobService, RollsOutPdfService pdfService,
            FormVersionRepository formVersionRepository, FormRepository formRepository,
            RollsOutPrintPdf rollsOutPrintPdf) {
        this.rollsOutRepository = rollsOutRepository;
        this.auditLogService = auditLogService;
        this.jobRepository = jobRepository;
        this.jobService = jobService;
        this.pdfService = pdfService;
        this.formVersionRepository = formVersionRepository;
        this.formRepository = formRepository;
        this.rollsOutPrintPdf = rollsOutPrintPdf;
    }

    @Transactional
    public RollsOut createRollsOut(CreateRollsOutRequest request) {
        if (rollsOutRepository.findByRollsOutNumber(request.rollsOutNumber()).isPresent()) {
            throw new IllegalArgumentException("RollsOut with number " + request.rollsOutNumber() + " already exists");
        }

        // 1. Fetch FormVersion and Form
        FormVersion version = formVersionRepository.findById(request.formVersionId())
                .orElseThrow(() -> new IllegalArgumentException("FormVersion not found: " + request.formVersionId()));
        
        Form form = formRepository.findById(version.getFormId())
                .orElseThrow(() -> new IllegalArgumentException("Form not found for version: " + version.getFormId()));

        // 2. Prepare Data for PDF
        String rollsOutId = UUID.randomUUID().toString();
        String barcode = "RO-" + request.rollsOutNumber();
        
        Size size = new Size();
        if (form.getSize() != null) {
            size.setWidth(form.getSize().getWidth());
            size.setHeight(form.getSize().getHeight());
        }
        size.setLength(0); // Optional for label

        List<Section> sections = new ArrayList<>();
        Section section = new Section();
        section.setFormVersionId(version.getId());
        section.setRepetition(version.getRepetition() != null ? version.getRepetition() : 0);
        sections.add(section);

        List<String> machines = new ArrayList<>();
        if (version.getPlanning() != null && version.getPlanning().getMachineId() != null) {
            machines.add(version.getPlanning().getMachineId());
        }

        String pdfFileName = "rolls-out-" + request.rollsOutNumber() + "-" + UUID.randomUUID().toString().substring(0, 8) + ".pdf";

        // 3. Generate PDF
        String generatedPdfPath = rollsOutPrintPdf.generate(
                barcode,
                new ArrayList<>(), // RepetitionResults not strictly needed for basic label
                sections,
                machines,
                pdfFileName,
                size
        );

        // 4. Create Entity
        RollsOut roll = new RollsOut();
        roll.setId(rollsOutId);
        roll.setRollsOutNumber(request.rollsOutNumber());
        roll.setBarcode(barcode);
        roll.setFormVersionId(request.formVersionId());
        roll.setFormNumber(request.formNumber());
        roll.setState(RollsOutState.CREATED);
        roll.setPdfPath(generatedPdfPath);
        roll.setPdfUrl("/api/production/rolls-out/" + rollsOutId + "/pdf");
        roll.setCreatedBy("system");
        roll.setCreatedAt(LocalDateTime.now());
        roll.setUpdatedAt(LocalDateTime.now());

        RollsOut saved = rollsOutRepository.save(roll);

        // 5. Mark FormVersion as deleted (produced)
        version.setDeleted(true);
        version.setUpdatedAt(LocalDateTime.now());
        formVersionRepository.save(version);

        auditLogService.log(saved.getId(), "ROLLS_OUT", "CREATE", "Output Roll created with PDF and version marked as produced: " + saved.getRollsOutNumber(),
                "system");
        return saved;
    }

    @Transactional
    public RollsOut updateState(String id, RollsOutState newState) {
        RollsOut roll = rollsOutRepository.findById(id)
                .filter(r -> !Boolean.TRUE.equals(r.getDeleted()))
                .orElseThrow(() -> new IllegalArgumentException("RollsOut not found: " + id));

        RollsOutState oldState = roll.getState();
        roll.setState(newState);
        roll.setUpdatedAt(LocalDateTime.now());

        RollsOut saved = rollsOutRepository.save(roll);
        auditLogService.log(saved.getId(), "ROLLS_OUT", "UPDATE_STATE",
                "State changed from " + oldState + " to " + newState, "system");

        // Trigger Job Progression if DONE
        if (newState == RollsOutState.DONE) {
            List<Job> jobs = jobRepository.findByFormVersionId(roll.getFormVersionId());
            for (Job job : jobs) {
              
                try {
                    // Try to complete Printing step if active
                    jobService.completeStep(job.getId(), "PRINTING", job.getQuantity(),
                            "Roll Finished: " + roll.getRollsOutNumber());
                    // And start next step (Cutting)
                    jobService.startNextStep(job.getId(), null); // Machine allocation for next step might be needed or
                                                                 // handled later
                } catch (Exception e) {
                  
                    System.err.println("Failed to auto-advance job " + job.getJobNumber() + ": " + e.getMessage());
                }
            }
        }

        return saved;
    }

    @Transactional
    public void create(CreateRollsOutCommandRequest request) {
        RollsOut roll = new RollsOut();
        String rollId = request.getId();
        roll.setId(rollId);
        roll.setRollsOutNumber(rollId);
        
        // Generate Barcode (dummy pattern based on example)
        roll.setBarcode("03200" + rollId + "00");
        
        // Initial States
        roll.setStatus("NOT_FINISHED");
        roll.setState(RollsOutState.CREATED);
        
        // Mock Step Generation (Planning Engine logic)
        RollsOut.RollsOutStep printingStep = new RollsOut.RollsOutStep();
        printingStep.setMachineId("M-PRINT-01");
        printingStep.setExpectedStartDateTime(LocalDateTime.now().plusHours(1));
        printingStep.setExpectedEndDateTime(LocalDateTime.now().plusHours(3));
        printingStep.setState("WAITING_FOR_MANUFACTURING");
        
        roll.setSteps(List.of(printingStep));
        
        // Generate PDF automatically
        String pdfPath = pdfService.generatePdf(roll);
        roll.setPdfPath(pdfPath);
        
        roll.setCreatedAt(LocalDateTime.now());
        roll.setUpdatedAt(LocalDateTime.now());
        rollsOutRepository.save(roll);
        
        auditLogService.log(roll.getId(), "ROLLS_OUT", "CREATE", 
                "RollsOut created with ID: " + roll.getId() + " and Barcode: " + roll.getBarcode(), "system");
    }

    @Transactional
    public void changeStatus(ChangeRollsOutStatusRequest request) {
        RollsOut rollsOut = rollsOutRepository.findById(request.getId())
                .orElseThrow(() -> new RuntimeException("RollsOut not found"));

        RollsOut.RollsOutState newState;
        try {
            newState = RollsOut.RollsOutState.valueOf(request.getStepState());
        } catch (Exception e) {
            throw new IllegalArgumentException("Invalid status: " + request.getStepState());
        }

        RollsOut.RollsOutState oldState = rollsOut.getState();
        rollsOut.setState(newState);
        rollsOut.setUpdatedAt(LocalDateTime.now());
        rollsOutRepository.save(rollsOut);

        auditLogService.log(rollsOut.getId(), "ROLLS_OUT", "CHANGE_STATUS", 
                "Status manually changed from " + oldState + " to " + newState, "system");
        
        if (newState == RollsOutState.DONE) {
            triggerJobProgression(rollsOut);
        }
    }

    public void triggerJobProgression(RollsOut roll) {
        if (roll.getFormVersionId() == null) return;
        
        List<Job> jobs = jobRepository.findByFormVersionId(roll.getFormVersionId());
        for (Job job : jobs) {
            try {
                jobService.completeStep(job.getId(), "PRINTING", job.getQuantity(),
                        "Roll Finished: " + roll.getRollsOutNumber());
                jobService.startNextStep(job.getId(), null);
            } catch (Exception e) {
                System.err.println("Failed to auto-advance job " + job.getJobNumber() + ": " + e.getMessage());
            }
        }
    }

    public void consumeRollsOut(String rollsOutNumber) {
        rollsOutRepository.findByRollsOutNumber(rollsOutNumber)
                .ifPresent(this::triggerJobProgression);
    }

    public List<RollsOut> findByFormVersionId(String formVersionId) {
        return rollsOutRepository.findByFormVersionId(formVersionId);
    }

    public RollsOut getRollsOutById(String id) {
        return rollsOutRepository.findById(id)
                .filter(r -> !Boolean.TRUE.equals(r.getDeleted()))
                .orElseThrow(() -> new IllegalArgumentException("RollsOut not found: " + id));
    }

    public List<RollsOut> findAll() {
        return rollsOutRepository.findAll().stream()
                .filter(r -> !Boolean.TRUE.equals(r.getDeleted()))
                .toList();
    }
}


