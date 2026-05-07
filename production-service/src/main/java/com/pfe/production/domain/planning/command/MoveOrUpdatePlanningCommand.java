package com.pfe.production.domain.planning.command;

import com.pfe.production.domain.planning.dto.MovePlanningRequest;

public class MoveOrUpdatePlanningCommand {

    private final MovePlanningRequest request;
    private final String userId;

    private MoveOrUpdatePlanningCommand(MovePlanningRequest request, String userId) {
        this.request = request;
        this.userId = userId;
    }

    public static MoveOrUpdatePlanningCommand from(MovePlanningRequest request, String userId) {
        return new MoveOrUpdatePlanningCommand(request, userId);
    }

    public MovePlanningRequest getRequest() {
        return request;
    }

    public String getUserId() {
        return userId;
    }
}
