package com.pfe.production.domain.planning.dto;

import com.pfe.production.domain.formversion.model.FormVersion;

public class PlanningViewDTO {

    private String qualityName;
    private String color;

    public static PlanningViewDTO from(FormVersion fv) {
        PlanningViewDTO dto = new PlanningViewDTO();
        dto.qualityName = fv.getDisplayQualityName();
        dto.color = fv.getDisplayColor();

        return dto;
    }

    // Getters and Setters
    public String getQualityName() {
        return qualityName;
    }

    public void setQualityName(String qualityName) {
        this.qualityName = qualityName;
    }

    public String getColor() {
        return color;
    }

    public void setColor(String color) {
        this.color = color;
    }
}
