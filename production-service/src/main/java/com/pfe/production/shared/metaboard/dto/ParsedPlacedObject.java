package com.pfe.production.shared.metaboard.dto;

/**
 * Represents a single placed object (order item) parsed from the Metaboard XML
 * layout.
 * Maps to a {@code <PlacedObject>} element in the JDF/CutSheet XML.
 *
 * @param componentName         the raw ComponentName attribute (e.g.
 *                              "IPO_235827", "PCC_100-3")
 * @param width                 width in centimeters from the XML
 * @param height                height in centimeters from the XML
 * @param positionX             X position on the print sheet (from CTM matrix)
 * @param positionY             Y position on the print sheet (from CTM matrix)
 * @param isReprint             true if ComponentName ends with _R suffix
 * @param originalComponentName if reprint, the ComponentName without _R suffix;
 *                              otherwise same as componentName
 */
public record ParsedPlacedObject(
        String componentName,
        double width,
        double height,
        double positionX,
        double positionY,
        boolean isReprint,
        String originalComponentName) {
}

