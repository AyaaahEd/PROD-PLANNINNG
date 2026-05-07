package com.pfe.production.domain.planning.dto;

import java.util.List;

public class VerifyRequest {
    public List<FormVersionInput> form_versions;
    public String start_date;
    public boolean only_fixed;
}
