package com.pfe.production.domain.planning.command;

import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
public class AsyncCommandDispatcher {

    private final MoveOrUpdatePlanningHandler handler;

    public AsyncCommandDispatcher(MoveOrUpdatePlanningHandler handler) {
        this.handler = handler;
    }

    @Async
    public void dispatch(MoveOrUpdatePlanningCommand command) {
        handler.handle(command);
    }
}
