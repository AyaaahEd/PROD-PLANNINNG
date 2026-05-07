package com.pfe.production.domain.planning.controller;

import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.pfe.production.domain.planning.service.PlanningVerificationService;
import com.pfe.production.domain.planning.dto.VerifyRequest;
import com.pfe.production.domain.planning.dto.VerifyResponse;

@RestController
@RequestMapping("/api/planning")
public class PlanningController {

    private final PlanningVerificationService service;

    public PlanningController(PlanningVerificationService service) {
        this.service = service;
    }

    @PostMapping("/verify-multiple-form-versions")
    public VerifyResponse verify(
            @RequestBody VerifyRequest request) {

        return service.verify(request);
    }
}
