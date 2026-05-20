package com.pfe.production.domain.rollsout.command;
import com.pfe.production.domain.rollsout.service.CreateRollsOutHandler;
import com.pfe.production.domain.rollsout.service.ChangeRollsOutStatusHandler;
import org.springframework.stereotype.Service;

@Service
public class RollsOutCommandHandler {

    private final CreateRollsOutHandler createRollsOutHandler;
    private final ChangeRollsOutStatusHandler changeRollsOutStatusHandler;

    public RollsOutCommandHandler(CreateRollsOutHandler createRollsOutHandler, ChangeRollsOutStatusHandler changeRollsOutStatusHandler) {
        this.createRollsOutHandler = createRollsOutHandler;
        this.changeRollsOutStatusHandler = changeRollsOutStatusHandler;
    }

    public void handle(CreateRollsOutCommand command) {
        createRollsOutHandler.handle(command);
    }

    public void handle(ChangeRollsOutStatusCommand command) {
        changeRollsOutStatusHandler.handle(command);
    }
}
