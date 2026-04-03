package com.pfe.production.shared.workflow;

import com.pfe.production.domain.job.model.Job;
import com.pfe.production.domain.job.repository.JobRepository;
import com.pfe.production.domain.orderitem.model.OrderItem;
import com.pfe.production.domain.orderitem.repository.OrderItemRepository;
import com.pfe.production.domain.palette.model.JobPalette;
import com.pfe.production.domain.palette.repository.JobPaletteRepository;
import com.pfe.production.domain.audit.service.AuditLogService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

/**
 * Implements the upward state propagation chain from Section 7:
 * Palette → Job → OrderItem
 *
 * When a palette step completes:
 * 1. If ALL palette steps DONE → palette → DONE
 * 2. Check: are ALL palettes for this job DONE at this step?
 * → YES: job step → DONE
 * 3. Check: are ALL job steps DONE?
 * → YES: job → DONE
 * 4. Check: are ALL jobs for this orderItem DONE?
 * → YES: orderItem → DONE
 */
@Service
public class ProductionFlowService {

    private final JobRepository jobRepository;
    private final JobPaletteRepository jobPaletteRepository;
    private final OrderItemRepository orderItemRepository;
    private final AuditLogService auditLogService;

    public ProductionFlowService(JobRepository jobRepository,
            JobPaletteRepository jobPaletteRepository,
            OrderItemRepository orderItemRepository,
            AuditLogService auditLogService) {
        this.jobRepository = jobRepository;
        this.jobPaletteRepository = jobPaletteRepository;
        this.orderItemRepository = orderItemRepository;
        this.auditLogService = auditLogService;
    }

    /**
     * Called when a palette step is marked as done.
     * Triggers upward state propagation: Palette → Job → OrderItem.
     */
    @Transactional
    public void onPaletteStepDone(String paletteId, String stepName) {
        JobPalette palette = jobPaletteRepository.findById(paletteId)
                .orElseThrow(() -> new IllegalArgumentException("Palette not found: " + paletteId));

        // 1. End the step on the palette
        palette.endStep(stepName);
        jobPaletteRepository.save(palette);

        auditLogService.log(paletteId, "PALETTE", "STEP_DONE",
                "Step '" + stepName + "' completed on palette", "system");

        // 2. For each job in this palette, check if all palettes completed this step
        if (palette.getJobs() == null)
            return;

        for (JobPalette.JobInfo jobInfo : palette.getJobs()) {
            propagateToJob(jobInfo.getJobId(), stepName);
        }
    }

    /**
     * Checks if all palettes for a job have completed a given step.
     * If so, marks the job's corresponding step as DONE.
     */
    private void propagateToJob(String jobId, String stepName) {
        Job job = jobRepository.findById(jobId).orElse(null);
        if (job == null || job.getState() == Job.JobState.DONE)
            return;

        // Find all palettes containing this job
        List<JobPalette> palettes = jobPaletteRepository.findByJobsJobId(jobId);

        // Check if ALL palettes have this step DONE
        boolean allPalettesDone = palettes.stream().allMatch(p -> {
            if (p.getStepTracking() == null)
                return true;
            return p.getStepTracking().stream()
                    .filter(st -> st.getStepName().equalsIgnoreCase(stepName))
                    .allMatch(st -> "DONE".equals(st.getStatus()));
        });

        if (!allPalettesDone)
            return;

        // Mark the job step as DONE
        if (job.getStepTracking() != null) {
            job.getStepTracking().stream()
                    .filter(st -> st.getStep().equalsIgnoreCase(stepName))
                    .filter(st -> st.getState() != Job.StepState.DONE)
                    .findFirst()
                    .ifPresent(st -> {
                        st.setState(Job.StepState.DONE);
                        st.setEndDate(LocalDateTime.now());
                        auditLogService.log(jobId, "JOB", "STEP_DONE",
                                "Step '" + stepName + "' completed on job", "system");
                    });
        }

        // Check if ALL job steps are DONE → job → DONE
        if (job.isComplete()) {
            job.setState(Job.JobState.DONE);
            job.setUpdatedAt(LocalDateTime.now());
            auditLogService.log(jobId, "JOB", "JOB_DONE", "All steps completed", "system");

            // Propagate to OrderItem
            propagateToOrderItem(job.getOrderItemId());
        }

        jobRepository.save(job);
    }

    /**
     * Checks if all jobs for an order item are DONE.
     * If so, marks the order item as DONE.
     */
    private void propagateToOrderItem(String orderItemId) {
        if (orderItemId == null)
            return;

        OrderItem orderItem = orderItemRepository.findById(orderItemId).orElse(null);
        if (orderItem == null || orderItem.getState() == OrderItem.OrderItemState.DONE)
            return;

        // Find all jobs for this order item
        List<Job> jobs = jobRepository.findByOrderItemId(orderItemId);

        boolean allJobsDone = jobs.stream()
                .allMatch(j -> j.getState() == Job.JobState.DONE);

        if (allJobsDone) {
            orderItem.setState(OrderItem.OrderItemState.DONE);
            orderItem.setUpdatedAt(LocalDateTime.now());
            orderItemRepository.save(orderItem);

            auditLogService.log(orderItemId, "ORDER_ITEM", "ORDER_ITEM_DONE",
                    "All jobs completed for order item", "system");
        }
    }

    /**
     * Called when a palette starts printing.
     * Propagates IN_PROGRESS state downward: Palette → Job → OrderItem.
     */
    @Transactional
    public void onPaletteStarted(String paletteId) {
        JobPalette palette = jobPaletteRepository.findById(paletteId)
                .orElseThrow(() -> new IllegalArgumentException("Palette not found: " + paletteId));

        if (palette.getJobs() == null)
            return;

        for (JobPalette.JobInfo jobInfo : palette.getJobs()) {
            Job job = jobRepository.findById(jobInfo.getJobId()).orElse(null);
            if (job == null)
                continue;

            // Job → IN_PROGRESS
            if (job.getState() == Job.JobState.WAITING_FOR_MANUFACTURING) {
                job.setState(Job.JobState.IN_PROGRESS);
                job.setUpdatedAt(LocalDateTime.now());
                jobRepository.save(job);

                auditLogService.log(job.getId(), "JOB", "JOB_STARTED",
                        "Job started via palette", "system");

                // OrderItem → IN_PROGRESS
                if (job.getOrderItemId() != null) {
                    OrderItem oi = orderItemRepository.findById(job.getOrderItemId()).orElse(null);
                    if (oi != null && oi.getState() == OrderItem.OrderItemState.WAITING_FOR_MANUFACTURING) {
                        oi.setState(OrderItem.OrderItemState.IN_PROGRESS);
                        oi.setUpdatedAt(LocalDateTime.now());
                        orderItemRepository.save(oi);

                        auditLogService.log(oi.getId(), "ORDER_ITEM", "ORDER_ITEM_STARTED",
                                "Order item started via palette", "system");
                    }
                }
            }
        }
    }
}

