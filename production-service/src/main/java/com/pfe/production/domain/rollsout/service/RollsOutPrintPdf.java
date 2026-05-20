package com.pfe.production.domain.rollsout.service;

import com.lowagie.text.Document;
import com.lowagie.text.Font;
import com.lowagie.text.Paragraph;
import com.lowagie.text.pdf.PdfWriter;
import com.pfe.production.domain.rollsout.model.RepetitionResult;
import com.pfe.production.domain.rollsout.model.Section;
import com.pfe.production.domain.rollsout.model.Size;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.io.FileOutputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;

@Service
public class RollsOutPrintPdf {

    private static final Logger log = LoggerFactory.getLogger(RollsOutPrintPdf.class);

    public String generate(
            String barcode,
            List<RepetitionResult> repetitions,
            List<Section> sections,
            List<String> machines,
            String pdfFileName,
            Size size
    ) {
        try {
            // 1. Generate Local PDF
            Path dir = Paths.get("storage", "pdfs", "rolls-out");
            if (!Files.exists(dir)) {
                Files.createDirectories(dir);
            }

            Path filePath = dir.resolve(pdfFileName);
            Document document = new Document();
            PdfWriter.getInstance(document, new FileOutputStream(filePath.toFile()));

            document.open();
            
            Font titleFont = new Font(Font.HELVETICA, 18, Font.BOLD);
            Font normalFont = new Font(Font.HELVETICA, 12, Font.NORMAL);

            document.add(new Paragraph("Rolls Out Production Label", titleFont));
            document.add(new Paragraph("Barcode: " + barcode, normalFont));
            document.add(new Paragraph("Size: " + size.getWidth() + "x" + size.getHeight() + "x" + size.getLength(), normalFont));
            
            document.add(new Paragraph("\nSections:", normalFont));
            for (Section section : sections) {
                document.add(new Paragraph("- Form Version: " + section.getFormVersionId() + " (Rep: " + section.getRepetition() + ")", normalFont));
            }

            document.add(new Paragraph("\nMachines: " + String.join(", ", machines), normalFont));

            document.close();
            
            log.info("Local PDF generated: {}", filePath);
            
            // Return the filename to be stored in the DB (or a partial path)
            return pdfFileName;

        } catch (Exception e) {
            log.error("Error in local PDF generation: {}", e.getMessage(), e);
            throw new RuntimeException("Error generating local PDF: " + e.getMessage(), e);
        }
    }
}
