package com.pfe.production.domain.formversion.controller;

import com.pfe.production.domain.formversion.command.ChangeFormVersionStatusCommand;
import com.pfe.production.domain.formversion.command.FormVersionAsyncCommandDispatcher;
import com.pfe.production.domain.formversion.dto.ChangeFormVersionStatusRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/pp/api/commands")
public class FormVersionCommandController {

    private final FormVersionAsyncCommandDispatcher dispatcher;

    public FormVersionCommandController(FormVersionAsyncCommandDispatcher dispatcher) {
        this.dispatcher = dispatcher;
    }

    @PostMapping("/form-version/status")
    public ResponseEntity<Void> changeStatus(
            @RequestBody ChangeFormVersionStatusRequest request,
            Authentication authentication
    ) {
        String userId = authentication != null ? authentication.getName() : "anonymous";

        ChangeFormVersionStatusCommand command =
                ChangeFormVersionStatusCommand.from(request, userId);

        dispatcher.dispatch(command);

        return ResponseEntity.accepted().build();
    }
}
