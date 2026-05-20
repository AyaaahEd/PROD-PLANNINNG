package com.pfe.production.domain.rollsout.service;

import com.pfe.production.domain.rollsout.model.RepetitionResult;
import com.pfe.production.domain.rollsout.model.Size;
import com.pfe.production.domain.form.repository.FormRepository;
import org.springframework.stereotype.Service;
import com.pfe.production.domain.formversion.model.FormVersion;
import java.util.List;

@Service
public class CalculateSize {

    private final FormRepository formRepository;

    public CalculateSize(FormRepository formRepository) {
        this.formRepository = formRepository;
    }

    public Size calculate(List<RepetitionResult> repetitions) {
        Size size = new Size();
        
        if (repetitions != null && !repetitions.isEmpty()) {
            FormVersion fv = repetitions.get(0).getFormVersion();
            
            if (fv != null && fv.getFormId() != null) {
                formRepository.findById(fv.getFormId()).ifPresent(form -> {
                    if (form.getSize() != null) {
                        size.setWidth(form.getSize().getWidth() != null ? form.getSize().getWidth() : 1.95);
                        size.setHeight(form.getSize().getHeight() != null ? form.getSize().getHeight() : 0.4);
                    }
                });
            }
            
            size.setLength(repetitions.size() * 1.5); // Arbitrary length based on repetitions
        }
        
        // Fallbacks
        if (size.getWidth() == 0.0) size.setWidth(1.95);
        if (size.getHeight() == 0.0) size.setHeight(0.4);

        return size;
    }
}
