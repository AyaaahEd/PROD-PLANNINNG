package com.pfe.production.domain.planning.dto;

import java.util.List;

public class MovePlanningRequest {
    public List<FormVersionInput> form_versions;
    public boolean fixed;
    public String start_date_time;
}
