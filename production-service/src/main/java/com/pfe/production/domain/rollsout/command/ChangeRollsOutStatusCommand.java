package com.pfe.production.domain.rollsout.command;

import com.pfe.production.domain.rollsout.dto.ChangeRollsOutStatusRequest;

public class ChangeRollsOutStatusCommand {
    private final ChangeRollsOutStatusRequest request;
    private final String userId;

    private ChangeRollsOutStatusCommand(ChangeRollsOutStatusRequest request, String userId) {
        this.request = request;
        this.userId = userId;
    }

    public static ChangeRollsOutStatusCommand from(ChangeRollsOutStatusRequest request, String userId) {
        return new ChangeRollsOutStatusCommand(request, userId);
    }

    public String getRollsOutId() {
        return request.getId();
    }

    public String getStepState() {
        return request.getStepState();
    }

    public String getMachineId() {
        return request.getMachineId();
    }

    public String getUserId() {
        return userId;
    }
}
