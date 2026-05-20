package com.pfe.production.domain.formversion.dto;

import java.util.List;

public class ChangeFormVersionStatusRequest {

    private List<String> formVersionIds;
    private String status;

    public List<String> getFormVersionIds() {
        return formVersionIds;
    }

    public void setFormVersionIds(List<String> formVersionIds) {
        this.formVersionIds = formVersionIds;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }
}
