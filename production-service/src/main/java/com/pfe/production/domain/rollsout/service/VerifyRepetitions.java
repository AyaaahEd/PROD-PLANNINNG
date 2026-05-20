package com.pfe.production.domain.rollsout.service;

import com.pfe.production.domain.rollsout.model.RepetitionResult;
import com.pfe.production.domain.rollsout.model.Section;
import org.springframework.stereotype.Service;
import com.pfe.production.domain.formversion.model.FormVersion;
import java.util.List;

@Service
public class VerifyRepetitions {

    private final com.pfe.production.domain.formversion.repository.FormVersionRepository formVersionRepository;

    public VerifyRepetitions(com.pfe.production.domain.formversion.repository.FormVersionRepository formVersionRepository) {
        this.formVersionRepository = formVersionRepository;
    }

    public List<RepetitionResult> verify(List<Section> sections) {
        if (sections == null || sections.isEmpty()) {
            return List.of();
        }

        return sections.stream().map(section -> {
            FormVersion fv = formVersionRepository.findById(section.getFormVersionId())
                    .orElseThrow(() -> new IllegalArgumentException("FormVersion not found: " + section.getFormVersionId()));
            
            RepetitionResult result = new RepetitionResult();
            result.setFormVersion(fv);
            return result;
        }).toList();
    }
}
