package com.pfe.production.domain.rollsout.service;

import com.pfe.production.domain.formversion.model.FormVersion;
import org.springframework.stereotype.Service;

@Service
public class GetRollsOutQuality {
    public String get(FormVersion formVersion) {
        return formVersion.getQuality() != null ? formVersion.getQuality() : "DEFAULT";
    }
}
