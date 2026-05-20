package com.pfe.production.domain.formversion.command;

import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
public class FormVersionAsyncCommandDispatcher {

    private final ChangeFormVersionStatusHandler handler;

    public FormVersionAsyncCommandDispatcher(ChangeFormVersionStatusHandler handler) {
        this.handler = handler;
    }

    @Async
    public void dispatch(ChangeFormVersionStatusCommand command) {
        handler.handle(command);
    }
}
