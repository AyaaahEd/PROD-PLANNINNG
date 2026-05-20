package com.pfe.production.domain.formversion.command;

import com.pfe.production.domain.formversion.service.FormVersionService;
import org.springframework.stereotype.Service;

@Service
public class ChangeFormVersionStatusHandler {

    private final FormVersionService formVersionService;

    public ChangeFormVersionStatusHandler(FormVersionService formVersionService) {
        this.formVersionService = formVersionService;
    }

    public void handle(ChangeFormVersionStatusCommand command) {
        formVersionService.changeStatus(command.getRequest());
    }
}
