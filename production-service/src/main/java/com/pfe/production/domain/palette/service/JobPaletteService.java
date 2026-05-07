package com.pfe.production.domain.palette.service;

import com.pfe.production.domain.palette.dto.CreatePaletteRequest;

import com.pfe.production.shared.sequence.service.SequenceGeneratorService;
import com.pfe.production.domain.audit.service.AuditLogService;

import com.pfe.production.domain.formversion.model.FormVersion;
import com.pfe.production.domain.job.model.Job;
import com.pfe.production.domain.formversion.repository.FormVersionRepository;
import com.pfe.production.domain.job.repository.JobRepository;

import com.pfe.production.domain.palette.model.JobPalette;
import com.pfe.production.domain.palette.repository.JobPaletteRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
public class JobPaletteService {

    private final JobPaletteRepository jobPaletteRepository;
    private final JobRepository jobRepository;
    private final FormVersionRepository formVersionRepository;
    private final SequenceGeneratorService sequenceGeneratorService;
    private final AuditLogService auditLogService;

    public JobPaletteService(JobPaletteRepository jobPaletteRepository, JobRepository jobRepository,
            FormVersionRepository formVersionRepository, SequenceGeneratorService sequenceGeneratorService,
            AuditLogService auditLogService) {
        this.jobPaletteRepository = jobPaletteRepository;
        this.jobRepository = jobRepository;
        this.formVersionRepository = formVersionRepository;
        this.sequenceGeneratorService = sequenceGeneratorService;
        this.auditLogService = auditLogService;
    }

    @Transactional
    public JobPalette createPalette(CreatePaletteRequest request) {
        // 1. Validate max jobs
        if (request.jobIds().size() > 10) {
            throw new IllegalArgumentException("Maximum 10 jobs allowed per palette");
        }

        // 2. Fetch Jobs and Validate Compatibility
        List<JobPalette.JobInfo> jobInfos = new ArrayList<>();
        String machineName = null;

        for (int i = 0; i < request.jobIds().size(); i++) {
            String jobId = request.jobIds().get(i);
            Job job = jobRepository.findById(jobId)
                    .filter(j -> !Boolean.TRUE.equals(j.getDeleted()))
                    .orElseThrow(() -> new IllegalArgumentException("Job not found: " + jobId));

            // Check State
            if (job.getState() != Job.JobState.WAITING_FOR_MANUFACTURING
                    && job.getState() != Job.JobState.IN_PROGRESS) {
                throw new IllegalStateException(
                        "Job " + job.getJobNumber() + " must be WAITING_FOR_MANUFACTURING or IN_PROGRESS");
            }

            // Check if already in a palette
            if (job.getJobPaletteId() != null) {
                throw new IllegalStateException(
                        "Job " + job.getJobNumber() + " is already assigned to palette " + job.getJobPaletteId());
            }

            // Check Machine Compatibility (via FormVersion)
            FormVersion fv = formVersionRepository.findById(job.getFormVersionId())
                    .orElseThrow(() -> new IllegalArgumentException("FormVersion not found for job: " + jobId));

            if (fv.getPlanning() == null || !request.machineId().equals(fv.getPlanning().getMachineId())) {
                throw new IllegalStateException(
                        "Job " + job.getJobNumber() + " is not planned for machine " + request.machineId());
            }

            if (machineName == null) {
                machineName = fv.getPlanning().getMachineName();
            }

            JobPalette.JobInfo info = new JobPalette.JobInfo();
            info.setJobId(job.getId());
            info.setJobNumber(job.getJobNumber());
            info.setFormNumber(job.getFormNumber());
            info.setQuantity(job.getQuantity());
            info.setPosition(i + 1);
            jobInfos.add(info);
        }

        // 3. Create Palette
        JobPalette palette = new JobPalette();
        palette.setPaletteNumber(sequenceGeneratorService.generatePaletteNumber());
        palette.setMachineId(request.machineId());
        palette.setMachineName(machineName);
        palette.setJobs(jobInfos);
        palette.setState(JobPalette.PaletteState.WAITING_FOR_MANUFACTURING);
        palette.setCreatedAt(LocalDateTime.now());
        palette.setUpdatedAt(LocalDateTime.now());
        palette.setCreatedBy("system");

        JobPalette savedPalette = jobPaletteRepository.save(palette);

        // 4. Update Jobs with Palette ID
        for (String jobId : request.jobIds()) {
            Job job = jobRepository.findById(jobId).orElseThrow();
            job.setJobPaletteId(savedPalette.getId());
            jobRepository.save(job);
        }

        auditLogService.log(savedPalette.getId(), "PALETTE", "CREATE_PALETTE",
                "Palette created with " + jobInfos.size() + " jobs", "system");
        return savedPalette;
    }

    @Transactional
    public JobPalette validatePalette(String id) {
        JobPalette palette = jobPaletteRepository.findById(id)
                .filter(p -> !Boolean.TRUE.equals(p.getDeleted()))
                .orElseThrow(() -> new IllegalArgumentException("Palette not found: " + id));

        if (palette.getState() != JobPalette.PaletteState.WAITING_FOR_MANUFACTURING) {
            throw new IllegalStateException("Palette must be in WAITING_FOR_MANUFACTURING state to validate");
        }

        // Validation is now a no-op state-wise (stays WAITING_FOR_MANUFACTURING)
        palette.setUpdatedAt(LocalDateTime.now());

        JobPalette saved = jobPaletteRepository.save(palette);
        auditLogService.log(saved.getId(), "PALETTE", "VALIDATE_PALETTE", "Palette validated", "system");
        return saved;
    }

    @Transactional
    public JobPalette generatePdf(String id) {
        JobPalette palette = jobPaletteRepository.findById(id)
                .filter(p -> !Boolean.TRUE.equals(p.getDeleted()))
                .orElseThrow(() -> new IllegalArgumentException("Palette not found: " + id));

        if (!palette.canBePrinted()) {
            throw new IllegalStateException("Palette must be VALIDATED to print");
        }

        // Use domain behavior method
        String mockPath = "/storage/palettes/" + palette.getPaletteNumber() + ".pdf";
        palette.print(mockPath);

        JobPalette saved = jobPaletteRepository.save(palette);

        // Update all jobs to IN_PROGRESS
        for (JobPalette.JobInfo jobInfo : palette.getJobs()) {
            Job job = jobRepository.findById(jobInfo.getJobId()).orElseThrow();
            if (job.getState() == Job.JobState.WAITING_FOR_MANUFACTURING) {
                job.setState(Job.JobState.IN_PROGRESS);
                job.setUpdatedAt(LocalDateTime.now());

                // Also start the first step if not started
                if (job.getStepTracking() != null && !job.getStepTracking().isEmpty()) {
                    Job.StepTracking firstStep = job.getStepTracking().get(0);
                    if (firstStep.getState() == Job.StepState.WAITING_FOR_MANUFACTURING) {
                        firstStep.setState(Job.StepState.IN_PROGRESS);
                        firstStep.setStartDate(LocalDateTime.now());
                        auditLogService.log(job.getId(), "JOB", "START_STEP",
                                "Auto-started step " + firstStep.getStep() + " via Palette Print", "system");
                    }
                }

                jobRepository.save(job);
                auditLogService.log(job.getId(), "JOB", "START_JOB", "Job auto-started via Palette Print", "system");
            }
        }

        auditLogService.log(saved.getId(), "PALETTE", "PRINT_PALETTE", "Palette printed (PDF generated)", "system");
        return saved;
    }

    @Transactional
    public JobPalette completePalette(String id) {
        JobPalette palette = jobPaletteRepository.findById(id)
                .filter(p -> !Boolean.TRUE.equals(p.getDeleted()))
                .orElseThrow(() -> new IllegalArgumentException("Palette not found: " + id));

        if (palette.getState() != JobPalette.PaletteState.IN_PROGRESS) {
            throw new IllegalStateException("Palette must be IN_PROGRESS to complete");
        }

        palette.setState(JobPalette.PaletteState.DONE);
        palette.setUpdatedAt(LocalDateTime.now());

        JobPalette saved = jobPaletteRepository.save(palette);
        auditLogService.log(saved.getId(), "PALETTE", "COMPLETE_PALETTE", "Palette completed", "system");
        return saved;
    }

    public Optional<JobPalette> getPaletteById(String id) {
        return jobPaletteRepository.findById(id).filter(p -> !Boolean.TRUE.equals(p.getDeleted()));
    }

    public List<JobPalette> findAll() {
        return jobPaletteRepository.findAll().stream()
                .filter(p -> !Boolean.TRUE.equals(p.getDeleted()))
                .toList();
    }

    @Transactional
    public JobPalette updateState(String id, JobPalette.PaletteState newState) {
        JobPalette palette = jobPaletteRepository.findById(id)
                .filter(p -> !Boolean.TRUE.equals(p.getDeleted()))
                .orElseThrow(() -> new IllegalArgumentException("Palette not found: " + id));

        palette.setState(newState);
        palette.setUpdatedAt(LocalDateTime.now());

        JobPalette saved = jobPaletteRepository.save(palette);
        auditLogService.log(saved.getId(), "PALETTE", "UPDATE_STATE", "State updated to " + newState, "system");
        return saved;
    }

    @Transactional
    public void deletePalette(String id) {
        JobPalette palette = jobPaletteRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Palette not found: " + id));

        palette.setDeleted(true);
        palette.setUpdatedAt(LocalDateTime.now());
        jobPaletteRepository.save(palette);

        auditLogService.log(id, "PALETTE", "DELETE", "Palette soft-deleted", "system");
    }
}



