package com.pfe.production.domain.rollsout.service;

import com.pfe.production.domain.formversion.model.FormVersion;
import com.pfe.production.domain.formversion.repository.FormVersionRepository;
import com.pfe.production.domain.machine.model.Machine;
import com.pfe.production.domain.rollsout.command.CreateRollsOutCommand;
import com.pfe.production.domain.rollsout.model.*;
import com.pfe.production.domain.rollsout.model.RepetitionResult;
import com.pfe.production.domain.rollsout.repository.RollsOutRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class CreateRollsOutHandler {

    private static final Logger log = LoggerFactory.getLogger(CreateRollsOutHandler.class);

    private final VerifyRepetitions verifyRepetitions;
    private final CalculateSize calculateSize;
    private final GetRollsOutNumber getRollsOutNumber;
    private final RollsOutPrintPdf rollsOutPrintPdf;
    private final GetRollsOutQuality getRollsOutQuality;
    private final CheckAuthorization checkAuthorization;
    private final FormVersionRepository formVersionRepository;
    private final RollsOutRepository rollsOutRepository;

    public CreateRollsOutHandler(
            VerifyRepetitions verifyRepetitions,
            CalculateSize calculateSize,
            GetRollsOutNumber getRollsOutNumber,
            RollsOutPrintPdf rollsOutPrintPdf,
            GetRollsOutQuality getRollsOutQuality,
            CheckAuthorization checkAuthorization,
            FormVersionRepository formVersionRepository,
            RollsOutRepository rollsOutRepository
    ) {
        this.verifyRepetitions = verifyRepetitions;
        this.calculateSize = calculateSize;
        this.getRollsOutNumber = getRollsOutNumber;
        this.rollsOutPrintPdf = rollsOutPrintPdf;
        this.getRollsOutQuality = getRollsOutQuality;
        this.checkAuthorization = checkAuthorization;
        this.formVersionRepository = formVersionRepository;
        this.rollsOutRepository = rollsOutRepository;
    }

    public void handle(CreateRollsOutCommand command) {
        log.info("Handling CreateRollsOutCommand for ID: {}", command.getRollsOutId());

        String rollsOutId = command.getRollsOutId();
        String userId = command.getUserId();
        List<Section> sections = command.getSections();

        // 1. Check Authorization
        checkAuthorization.check(userId, "ROLLS_OUT", "CREATE");

        // 2. Verify Repetitions
        List<RepetitionResult> repetitions = verifyRepetitions.verify(sections);
        if (repetitions.isEmpty()) {
            throw new RuntimeException("No repetitions found for sections");
        }

        // 3. Calculate Size
        Size size = calculateSize.calculate(repetitions);

        // 4. Get Form Version
        String formVersionId = sections.get(0).getFormVersionId();
        FormVersion formVersion = formVersionRepository.findById(formVersionId)
                .orElseThrow(() -> new RuntimeException("FormVersion not found: " + formVersionId));

        // 6. Get Quality
        String quality = getRollsOutQuality.get(formVersion);

        // 7. Generate Number + Barcode
        RollsOutNumberResult numberResult = getRollsOutNumber.generate(size, quality);
        String rollsOutNumber = numberResult.getNumber();
        String barcode = numberResult.getBarcode();

        // 8. Generate PDF File Name
        String pdfFileName = "rolls-out-" + rollsOutNumber + "-" + UUID.randomUUID().toString().substring(0, 8) + ".pdf";

        // 9. Load Steps
        List<FormVersion.StepTracking> stepsTracking =
                (formVersion.getStepTracking() != null ? formVersion.getStepTracking() : new ArrayList<FormVersion.StepTracking>())
                  .stream()
                  .filter(step -> !Machine.PRINTING_MACHINES.contains(step.getMachineId()))
                  .collect(Collectors.toList());

        List<String> machines = stepsTracking.stream()
                     .map(FormVersion.StepTracking::getMachineId)
                     .collect(Collectors.toList());

        // 12. Generate PDF
        String pdfFileNameStored = rollsOutPrintPdf.generate(
                barcode,
                repetitions,
                sections,
                machines,
                pdfFileName,
                size
        );

        String downloadUrl = "/api/production/rolls-out/" + rollsOutId + "/pdf";

        // 13. Create Entity using setters
        RollsOut rollsOut = new RollsOut();
        rollsOut.setId(rollsOutId);
        rollsOut.setRollsOutNumber(rollsOutNumber);
        rollsOut.setBarcode(barcode);
        rollsOut.setSize(size);
        rollsOut.setPdfPath(pdfFileNameStored);
        rollsOut.setPdfUrl(downloadUrl);
        rollsOut.setCreatedBy(userId);
        rollsOut.setState(RollsOut.RollsOutState.CREATED);
        rollsOut.setStatus("NOT_FINISHED");
        rollsOut.setCreatedAt(LocalDateTime.now());
        rollsOut.setUpdatedAt(LocalDateTime.now());
        rollsOut.setFormVersionId(formVersionId);
        rollsOut.setFormNumber(formVersion.getFormNumber());

        if (sections != null) {
            rollsOut.setSections(sections.stream().map(s -> {
                RollsOut.RollsOutSection rs = new RollsOut.RollsOutSection();
                rs.setFormVersionId(s.getFormVersionId());
                rs.setRepetition(s.getRepetition());
                return rs;
            }).collect(Collectors.toList()));
        }

        if (stepsTracking != null) {
            rollsOut.setSteps(stepsTracking.stream().map(st -> {
                RollsOut.RollsOutStep rs = new RollsOut.RollsOutStep();
                rs.setMachineId(st.getMachineId());
                rs.setState("PENDING");
                return rs;
            }).collect(Collectors.toList()));
        }

        // 14. Save
        rollsOutRepository.save(rollsOut);
        log.info("RollsOut created and saved: {}", rollsOut.getId());
    }
}
