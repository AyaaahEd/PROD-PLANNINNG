package com.pfe.production.shared.workflow.service;

import com.pfe.production.domain.formversion.model.FormVersion;
import com.pfe.production.domain.job.model.Job;
import org.springframework.stereotype.Service;

import com.pfe.production.shared.workflow.model.WorkflowStep;

import java.util.List;
import java.util.stream.Collectors;

/**
 * Translates workflow configuration steps into entity-level step tracking.
 * Bridge between WorkflowEngine config and actual domain entities.
 */
@Service
public class StepBuilder {

    private final WorkflowEngine workflowEngine;

    public StepBuilder(WorkflowEngine workflowEngine) {
        this.workflowEngine = workflowEngine;
    }

    /**
     * Builds FormVersion step tracking from workflow config.
     * Only includes steps where type = "form" (tracked at FormVersion level).
     */
    public List<FormVersion.StepTracking> buildFormVersionSteps(String quality, boolean hasBorder) {
        List<WorkflowStep> steps = workflowEngine.getWorkflowForOrder(quality, hasBorder);

        return steps.stream()
                .filter(s -> "form".equalsIgnoreCase(s.getType()))
                .map(s -> {
                    FormVersion.StepTracking st = new FormVersion.StepTracking();
                    st.setStepName(s.getMachineName());
                    st.setMachineId(s.getMachineId());
                    st.setMachineName(s.getMachineName());
                    st.setStatus("WAITING_FOR_MANUFACTURING");
                    return st;
                })
                .collect(Collectors.toList());
    }

    /**
     * Builds Job step tracking from workflow config.
     * Includes ALL steps (both "form" and "job" types) so the Job
     * knows the full machine sequence.
     */
    public List<Job.StepTracking> buildJobSteps(String quality, boolean hasBorder) {
        List<WorkflowStep> steps = workflowEngine.getWorkflowForOrder(quality, hasBorder);

        return steps.stream()
                .map(s -> {
                    Job.StepTracking st = new Job.StepTracking();
                    st.setStep(s.getMachineName());
                    st.setMachineId(s.getMachineId());
                    st.setState(Job.StepState.WAITING_FOR_MANUFACTURING);
                    return st;
                })
                .collect(Collectors.toList());
    }

    /**
     * Builds Job step tracking for only "job"-type steps.
     * These are post-printing steps (cutting, sewing, coating+inline).
     */
    public List<Job.StepTracking> buildJobOnlySteps(String quality, boolean hasBorder) {
        List<WorkflowStep> steps = workflowEngine.getWorkflowForOrder(quality, hasBorder);

        return steps.stream()
                .filter(s -> "job".equalsIgnoreCase(s.getType()))
                .map(s -> {
                    Job.StepTracking st = new Job.StepTracking();
                    st.setStep(s.getMachineName());
                    st.setMachineId(s.getMachineId());
                    st.setState(Job.StepState.WAITING_FOR_MANUFACTURING);
                    return st;
                })
                .collect(Collectors.toList());
    }
}


