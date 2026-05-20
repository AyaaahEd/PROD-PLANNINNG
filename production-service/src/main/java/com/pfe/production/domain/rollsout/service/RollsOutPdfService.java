package com.pfe.production.domain.rollsout.service;

import com.pfe.production.domain.rollsout.model.RollsOut;
import org.springframework.stereotype.Service;

import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.UUID;

@Service
public class RollsOutPdfService {

    public String generatePdf(RollsOut rollsOut) {
        
        String fileName = "rolls-out-" + rollsOut.getRollsOutNumber() + "-" + UUID.randomUUID().toString().substring(0, 8) + ".pdf";
        Path pdfPath = Paths.get("storage", "pdfs", "rolls-out", fileName);
        
        return pdfPath.toString();
    }
}
