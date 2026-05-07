package com.pfe.production.domain.planning.dto;

import java.util.ArrayList;
import java.util.List;

public class VerifyResponse {
    public boolean valid;
    public List<String> errors = new ArrayList<>();
}
