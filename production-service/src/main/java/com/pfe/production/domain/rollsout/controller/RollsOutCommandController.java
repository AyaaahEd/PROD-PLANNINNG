package com.pfe.production.domain.rollsout.controller;

import com.pfe.production.domain.rollsout.command.ChangeRollsOutStatusCommand;
import com.pfe.production.domain.rollsout.command.CreateRollsOutCommand;
import com.pfe.production.domain.rollsout.command.RollsOutAsyncCommandDispatcher;
import com.pfe.production.domain.rollsout.dto.ChangeRollsOutStatusRequest;
import com.pfe.production.domain.rollsout.dto.CreateRollsOutCommandRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/pp/api/commands")
public class RollsOutCommandController {

    private final RollsOutAsyncCommandDispatcher dispatcher;

    public RollsOutCommandController(RollsOutAsyncCommandDispatcher dispatcher) {
        this.dispatcher = dispatcher;
    }

    @PostMapping("/rolls-out")
    public ResponseEntity<Void> create(
            @RequestBody CreateRollsOutCommandRequest request,
            Authentication authentication
    ) {
        String userId = authentication != null ? authentication.getName() : "anonymous";
        CreateRollsOutCommand command = CreateRollsOutCommand.from(request, userId);
        dispatcher.dispatch(command);
        return ResponseEntity.accepted().build();
    }

    @PostMapping("/rolls-out/status")
    public ResponseEntity<Void> changeStatus(
            @RequestBody ChangeRollsOutStatusRequest request,
            Authentication authentication
    ) {
        String userId = authentication != null ? authentication.getName() : "anonymous";
        ChangeRollsOutStatusCommand command = ChangeRollsOutStatusCommand.from(request, userId);
        dispatcher.dispatch(command);
        return ResponseEntity.accepted().build();
    }
}
