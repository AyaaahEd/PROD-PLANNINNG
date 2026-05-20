package com.pfe.production.domain.rollsout.service;

import com.pfe.production.domain.rollsout.command.ChangeRollsOutStatusCommand;
import com.pfe.production.domain.rollsout.model.RollsOut;
import com.pfe.production.domain.rollsout.repository.RollsOutRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ChangeRollsOutStatusHandler {

    private final RollsOutRepository repository;
    private final RollsOutService rollsOutService;

    public ChangeRollsOutStatusHandler(RollsOutRepository repository, RollsOutService rollsOutService) {
        this.repository = repository;
        this.rollsOutService = rollsOutService;
    }

    @Transactional
    public void handle(ChangeRollsOutStatusCommand command) {

        RollsOut rollsOut = repository.findById(command.getRollsOutId())
                .orElseThrow(() -> new RuntimeException("RollsOut not found with ID: " + command.getRollsOutId()));

        if (command.getStepState().equals("IN_PROGRESS")) {

            rollsOut.startRollsOut(
                    command.getMachineId(),
                    command.getUserId()
            );

        } else if (command.getStepState().equals("DONE")) {

            rollsOut.endRollsOut(
                    command.getMachineId(),
                    command.getUserId()
            );

            boolean allDone = rollsOut.getSteps()
                    .stream()
                    .allMatch(s -> s.getState().equals("DONE"));

            if (allDone) {
                consumeRollsOut(
                        rollsOut.getRollsOutNumber()
                );
            }
        }

        repository.save(rollsOut);
    }

    private void consumeRollsOut(String rollsOutNumber) {
        rollsOutService.consumeRollsOut(rollsOutNumber);
    }
}
