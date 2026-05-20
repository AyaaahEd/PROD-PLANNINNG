package com.pfe.production.domain.planning.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;

import com.pfe.production.domain.planning.repository.PlanningFormVersionRepository;
import com.pfe.production.domain.planning.dto.VerifyRequest;
import com.pfe.production.domain.planning.dto.VerifyResponse;
import com.pfe.production.domain.planning.dto.FormVersionInput;
import com.pfe.production.domain.planning.model.FormVersion;
import com.pfe.production.domain.planning.model.Step;

@Service
public class PlanningVerificationService {

    private final PlanningFormVersionRepository repository;
    private final com.pfe.production.domain.formversion.repository.FormVersionRepository globalFormVersionRepository;

    public PlanningVerificationService(
            PlanningFormVersionRepository repository,
            com.pfe.production.domain.formversion.repository.FormVersionRepository globalFormVersionRepository) {
        this.repository = repository;
        this.globalFormVersionRepository = globalFormVersionRepository;
    }

    @Transactional
    public VerifyResponse verify(VerifyRequest request) {

        VerifyResponse response = new VerifyResponse();
        List<String> errors = new ArrayList<>();

        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");
        LocalDateTime startDate = LocalDateTime.parse(request.start_date, formatter);

        // 🔁 boucle sur chaque form version
        if (request.form_versions != null) {
            for (FormVersionInput input : request.form_versions) {

                FormVersion fv = repository.findById(input.form_id)
                        .orElseThrow(() -> new RuntimeException("FormVersion not found"));

                // 🔁 répétitions
                for (int i = 0; i < input.repetition; i++) {

                    // ⚠️ On garde + jours (identique PHP), à adapter si la logique change en minutes/slots
                    LocalDateTime currentStart = startDate.plusDays(i);

                    simulateFormVersion(
                            fv,
                            currentStart,
                            request.only_fixed,
                            errors
                    );
                }
            }
        }

        response.errors = errors;
        response.valid = errors.isEmpty();
        return response;
    }

    private void simulateFormVersion(
            FormVersion fv,
            LocalDateTime start,
            boolean onlyFixed,
            List<String> errors
    ) {

        LocalDateTime cursor = start;

        if (fv.getSteps() != null) {
            for (Step step : fv.getSteps()) {

                LocalDateTime end = cursor.plusMinutes(step.getDurationMinutes());

                // 🔥 gérer only_fixed
                if (onlyFixed && !step.isFixed()) {
                    // On avance quand même le temps (le step est ignoré pour la vérification, mais consomme du temps)
                    cursor = end;
                    continue;
                }

                // 🔍 vérifier machine en base de données
                if (isMachineBusy(step.getMachineId(), cursor, end)) {
                    errors.add(
                            "Machine " + step.getMachineId() +
                            " busy between " + cursor + " and " + end
                    );
                }

                // avancer le temps
                cursor = end;
            }
        }
    }

    private boolean isMachineBusy(
            String machineId,
            LocalDateTime start,
            LocalDateTime end
    ) {
        // ✔ Vérification réelle en base de données
        return globalFormVersionRepository.countOverlappingPlanning(machineId, start, end) > 0;
    }
}
