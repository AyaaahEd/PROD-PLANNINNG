package com.pfe.production.domain.rollsout.command;

import com.pfe.production.domain.rollsout.dto.CreateRollsOutCommandRequest;
import com.pfe.production.domain.rollsout.model.Section;
import java.util.List;

public class CreateRollsOutCommand {
    private final CreateRollsOutCommandRequest request;
    private final String userId;

    private CreateRollsOutCommand(CreateRollsOutCommandRequest request, String userId) {
        this.request = request;
        this.userId = userId;
    }

    public static CreateRollsOutCommand from(CreateRollsOutCommandRequest request, String userId) {
        return new CreateRollsOutCommand(request, userId);
    }

    public String getRollsOutId() {
        return request.getId();
    }

    public String getCreatedUser() {
        return userId;
    }

    public List<Section> getSections() {
        return request.getSections();
    }

    public CreateRollsOutCommandRequest getRequest() {
        return request;
    }

    public String getUserId() {
        return userId;
    }
}
