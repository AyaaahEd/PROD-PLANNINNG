package com.pfe.production.shared.metaboard.dto;

import java.util.List;

/**
 * Represents a parsed form layout from the Metaboard XML.
 * Maps to the {@code <Layout>} element with its CutSheetSize attribute.
 *
 * @param formWidth       width of the print sheet in centimeters
 * @param formHeight      height of the print sheet in centimeters
 * @param repetitionCount number of repetitions (from Metaboard FlatToPlan API)
 * @param Grade           quality/grade from Metaboard (e.g. UNCOATED)
 * @param placedObjects   list of order items placed on this print sheet
 */
public record ParsedForm(
        double formWidth,
        double formHeight,
        int repetitionCount,
        String quality,
        List<ParsedPlacedObject> placedObjects) {
}

