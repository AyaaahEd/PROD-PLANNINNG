package com.pfe.production.domain.rollsout.command;

import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
public class RollsOutAsyncCommandDispatcher {

    private final RollsOutCommandHandler handler;

    public RollsOutAsyncCommandDispatcher(RollsOutCommandHandler handler) {
        this.handler = handler;
    }

    @Async
    public void dispatch(CreateRollsOutCommand command) {
        handler.handle(command);
    }

    @Async
    public void dispatch(ChangeRollsOutStatusCommand command) {
        handler.handle(command);
    }
}