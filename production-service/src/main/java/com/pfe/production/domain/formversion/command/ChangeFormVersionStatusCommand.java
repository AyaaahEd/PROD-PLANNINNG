package com.pfe.production.domain.formversion.command;

import com.pfe.production.domain.formversion.dto.ChangeFormVersionStatusRequest;

public class ChangeFormVersionStatusCommand {

    private final ChangeFormVersionStatusRequest request;
    private final String userId;

    private ChangeFormVersionStatusCommand(ChangeFormVersionStatusRequest request, String userId) {
        this.request = request;
        this.userId = userId;
    }

    public static ChangeFormVersionStatusCommand from(ChangeFormVersionStatusRequest request, String userId) {
        return new ChangeFormVersionStatusCommand(request, userId);
    }

    public ChangeFormVersionStatusRequest getRequest() {
        return request;
    }

    public String getUserId() {
        return userId;
    }
}
