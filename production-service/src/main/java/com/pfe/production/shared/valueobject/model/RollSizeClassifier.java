package com.pfe.production.shared.valueobject.model;

import java.util.Map;

/**
 * Classifies roll widths into S (small), M (medium), XL (extra large)
 * based on quality-specific thresholds as defined in Section 16.
 *
 * Used in form projections to determine roll size category.
 */
public final class RollSizeClassifier {

    private RollSizeClassifier() {
    } // utility class

    public enum RollSize {
        S, M, XL
    }

    /**
     * Quality group → [small_threshold, xl_threshold].
     * Width < small_threshold → S
     * Width >= small_threshold && <= xl_threshold → M
     * Width > xl_threshold → XL
     */
    private static final Map<String, double[]> THRESHOLDS = Map.of(
            "0700", new double[] { 1.70, 1.97 },
            "0701", new double[] { 1.70, 1.97 },
            "0705", new double[] { 1.70, 1.86 },
            "0600", new double[] { 1.70, 1.93 },
            "0610", new double[] { 1.70, 1.93 },
            "0607", new double[] { 1.70, 1.93 },
            "1001", new double[] { 1.70, 1.99 },
            "1002", new double[] { 1.70, 1.99 },
            "0334", new double[] { 1.75, 1.85 });

    /**
     * Classifies a roll width for a given quality code.
     *
     * @param qualityCode the quality code (e.g. "0700")
     * @param widthMeters the roll width in meters
     * @return S, M, or XL
     */
    public static RollSize classify(String qualityCode, double widthMeters) {
        double[] t = THRESHOLDS.get(qualityCode);

        if (t == null) {
            // Default: everything is M
            return RollSize.M;
        }

        if (widthMeters < t[0]) {
            return RollSize.S;
        } else if (widthMeters > t[1]) {
            return RollSize.XL;
        } else {
            return RollSize.M;
        }
    }
}

