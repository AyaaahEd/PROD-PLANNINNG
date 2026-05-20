package com.pfe.production.domain.rollsout.dto;

import com.pfe.production.domain.rollsout.model.Section;
import java.util.List;

public class CreateRollsOutCommandRequest {

    private String id;
    private List<Section> sections;

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public List<Section> getSections() {
        return sections;
    }

    public void setSections(List<Section> sections) {
        this.sections = sections;
    }
}
