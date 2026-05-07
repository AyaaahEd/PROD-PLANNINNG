package com.pfe.production.domain.planning.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.pfe.production.domain.planning.command.AsyncCommandDispatcher;
import com.pfe.production.domain.planning.command.MoveOrUpdatePlanningCommand;
import com.pfe.production.domain.planning.dto.MovePlanningRequest;

@RestController
@RequestMapping("/pp/api/commands")
public class PlanningCommandController {

    private final AsyncCommandDispatcher dispatcher;

    public PlanningCommandController(AsyncCommandDispatcher dispatcher) {
        this.dispatcher = dispatcher;
    }

    @PostMapping("/move-planning")
    public ResponseEntity<Void> movePlanning(
            @RequestBody MovePlanningRequest request,
            Authentication authentication
    ) {
        String userId = authentication != null ? authentication.getName() : "anonymous";

        MoveOrUpdatePlanningCommand command =
                MoveOrUpdatePlanningCommand.from(request, userId);

        dispatcher.dispatch(command);

        return ResponseEntity.accepted().build();
    }
}
