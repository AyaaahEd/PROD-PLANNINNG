package com.pfe.production.shared.metaboard.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;
import org.w3c.dom.*;

import com.pfe.production.shared.metaboard.dto.ParsedForm;
import com.pfe.production.shared.metaboard.dto.ParsedPlacedObject;

import javax.xml.parsers.DocumentBuilder;
import javax.xml.parsers.DocumentBuilderFactory;
import java.io.File;
import java.util.ArrayList;
import java.util.List;
import java.util.regex.Pattern;

/**
 * Parses Metaboard JDF/CutSheet XML files to extract form layouts
 * and placed objects (order items on the print sheet).
 *
 * Expected XML structure:
 * 
 * <pre>{@code
 * <Layout CutSheetSize="195 40">
 *   <PlacedObject ComponentName="IPO_235827" Width="123" Height="200">
 *     <Placement CTM="... 50.5 120.3"/>
 *   </PlacedObject>
 * </Layout>
 * }</pre>
 */
@Component
public class MetaboardXmlParser {

    private static final Logger log = LoggerFactory.getLogger(MetaboardXmlParser.class);
    private static final Pattern REPRINT_PATTERN = Pattern.compile("^(.+?)_R\\d*$");

    /**
     * Parses a Metaboard XML layout file.
     *
     * @param xmlFile the XML file extracted from the ZIP
     * @return a ParsedForm containing dimensions and placed objects
     * @throws RuntimeException if parsing fails
     */
    public ParsedForm parseLayout(File xmlFile) {
        try {
            DocumentBuilderFactory factory = DocumentBuilderFactory.newInstance();
            // Security: disable external entities
            factory.setFeature("http://apache.org/xml/features/disallow-doctype-decl", true);
            factory.setFeature("http://xml.org/sax/features/external-general-entities", false);
            factory.setFeature("http://xml.org/sax/features/external-parameter-entities", false);

            DocumentBuilder builder = factory.newDocumentBuilder();
            Document document = builder.parse(xmlFile);
            document.getDocumentElement().normalize();

            // Parse <Layout> element
            NodeList layoutNodes = document.getElementsByTagName("Layout");
            if (layoutNodes.getLength() == 0) {
                throw new RuntimeException("No <Layout> element found in XML: " + xmlFile.getName());
            }

            Element layoutElement = (Element) layoutNodes.item(0);

            // Parse CutSheetSize (e.g. "195 40" → width=1.95m, height=0.40m)
            String cutSheetSize = layoutElement.getAttribute("CutSheetSize");
            double[] formDimensions = parseCutSheetSize(cutSheetSize);

            // Parse <PlacedObject> elements
            NodeList placedObjectNodes = document.getElementsByTagName("PlacedObject");
            List<ParsedPlacedObject> placedObjects = new ArrayList<>();

            for (int i = 0; i < placedObjectNodes.getLength(); i++) {
                Element poElement = (Element) placedObjectNodes.item(i);
                ParsedPlacedObject po = parsePlacedObject(poElement);
                if (po != null) {
                    placedObjects.add(po);
                }
            }

            // Parse Copies attribute
            String copiesAttr = layoutElement.getAttribute("Copies");
            int copies = 1;
            if (copiesAttr != null && !copiesAttr.isBlank()) {
                try {
                    copies = Integer.parseInt(copiesAttr);
                } catch (NumberFormatException ignored) {}
            }
            
            // Parse Grade
            String quality = layoutElement.getAttribute("Grade");
            if (quality == null || quality.isBlank()) {
                quality = "UNCOATED";
            }

            log.info("Parsed XML {}: form={}x{}cm, copies={}, quality={}, {} items",
                    xmlFile.getName(), formDimensions[0], formDimensions[1], copies, quality, placedObjects.size());

            return new ParsedForm(formDimensions[0], formDimensions[1], copies, quality, placedObjects);

        } catch (Exception e) {
            throw new RuntimeException("Failed to parse Metaboard XML: " + xmlFile.getName(), e);
        }
    }

    /**
     * Parses CutSheetSize attribute (e.g. "195 40") into [width, height] in cm.
     */
    private double[] parseCutSheetSize(String cutSheetSize) {
        if (cutSheetSize == null || cutSheetSize.isBlank()) {
            throw new RuntimeException("CutSheetSize attribute is missing or empty");
        }

        String[] parts = cutSheetSize.trim().split("\\s+");
        if (parts.length < 2) {
            throw new RuntimeException("Invalid CutSheetSize format: " + cutSheetSize);
        }

        // Divide by 100 as per PHP script logic
        return new double[] {
                Double.parseDouble(parts[0]) / 100.0,
                Double.parseDouble(parts[1]) / 100.0
        };
    }

    /**
     * Parses a single <PlacedObject> element.
     */
    private ParsedPlacedObject parsePlacedObject(Element element) {
        String componentName = element.getAttribute("ComponentName");
        if (componentName == null || componentName.isBlank()) {
            log.warn("Skipping PlacedObject without ComponentName");
            return null;
        }

        double width = parseDoubleAttr(element, "Width", 0) / 100.0;
        double height = parseDoubleAttr(element, "Height", 0) / 100.0;

        // Parse position from <Placement CTM="..."> (last two values are X, Y)
        double posX = 0;
        double posY = 0;
        NodeList placements = element.getElementsByTagName("Placement");
        if (placements.getLength() > 0) {
            Element placement = (Element) placements.item(0);
            String ctm = placement.getAttribute("CTM");
            if (ctm != null && !ctm.isBlank()) {
                double[] ctmValues = parseCtm(ctm);
                if (ctmValues.length >= 2) {
                    posX = ctmValues[ctmValues.length - 2];
                    posY = ctmValues[ctmValues.length - 1];
                }
            }
        }

        // Detect reprints (_R suffix)
        boolean isReprint = REPRINT_PATTERN.matcher(componentName).matches();
        String originalName = componentName;
        if (isReprint) {
            var matcher = REPRINT_PATTERN.matcher(componentName);
            if (matcher.matches()) {
                originalName = matcher.group(1);
            }
        }

        return new ParsedPlacedObject(componentName, width, height, posX, posY, isReprint, originalName);
    }

    private double parseDoubleAttr(Element element, String attr, double defaultValue) {
        String value = element.getAttribute(attr);
        if (value == null || value.isBlank())
            return defaultValue;
        try {
            return Double.parseDouble(value);
        } catch (NumberFormatException e) {
            log.warn("Invalid double value for {}: {}", attr, value);
            return defaultValue;
        }
    }

    /**
     * Parses a CTM (Current Transformation Matrix) string.
     * Format: "a b c d tx ty" (6 values, space-separated).
     */
    private double[] parseCtm(String ctm) {
        String[] parts = ctm.trim().split("\\s+");
        double[] values = new double[parts.length];
        for (int i = 0; i < parts.length; i++) {
            try {
                values[i] = Double.parseDouble(parts[i]);
            } catch (NumberFormatException e) {
                values[i] = 0;
            }
        }
        return values;
    }
}

