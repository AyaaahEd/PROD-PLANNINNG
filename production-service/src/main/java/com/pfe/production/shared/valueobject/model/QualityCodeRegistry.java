package com.pfe.production.shared.valueobject.model;

import java.util.Map;
import java.util.Set;

/**
 * Registry of quality codes and their product types as defined in Section 16.
 * Provides lookup methods for product name, category, and special workflow
 * flags.
 */
public final class QualityCodeRegistry {

    private QualityCodeRegistry() {
    } // utility class

    /**
     * Quality code → Product name mapping.
     */
    private static final Map<String, String> PRODUCT_NAMES = Map.ofEntries(
            Map.entry("0201", "Pearl"),
            Map.entry("0334", "Country"),
            Map.entry("0411", "Globossoft / Jewel"),
            Map.entry("0413", "Melody"),
            Map.entry("0499", "Viva"),
            Map.entry("0500", "Viva"),
            Map.entry("0600", "Patio"),
            Map.entry("0607", "Impact Pro"),
            Map.entry("0610", "Level"),
            Map.entry("0700", "Velvet"),
            Map.entry("0701", "Velvet"),
            Map.entry("0705", "Volta"),
            Map.entry("1001", "Prestige Vilt"),
            Map.entry("1002", "Elegance Rubbermix"),
            Map.entry("1003", "Prestige Vilt"));

    /**
     * EFI printer products (Workflow 6).
     */
    private static final Set<String> EFI_PRODUCTS = Set.of(
            "Bolt", "Beau", "Mika", "Picnic", "Joy");

    /**
     * Quality codes that require sewing step (Workflow 4).
     */
    private static final Set<String> SEWING_REQUIRED = Set.of("0499", "0500");

    /**
     * Quality codes with fast production (3 working days).
     */
    private static final Set<String> FAST_PRODUCTION = Set.of("0700", "0701", "0705");

    /**
     * Premium quality codes (slower, higher-quality production).
     */
    private static final Set<String> PREMIUM_CODES = Set.of(
            "0334", "0411", "1001", "1002", "1003");

    public static String getProductName(String qualityCode) {
        return PRODUCT_NAMES.getOrDefault(qualityCode, "Unknown");
    }

    public static boolean isEfiProduct(String productName) {
        return EFI_PRODUCTS.contains(productName);
    }

    public static boolean requiresSewing(String qualityCode) {
        return SEWING_REQUIRED.contains(qualityCode);
    }

    public static boolean isFastProduction(String qualityCode) {
        return FAST_PRODUCTION.contains(qualityCode);
    }

    public static boolean isPremium(String qualityCode) {
        return PREMIUM_CODES.contains(qualityCode);
    }

    public static boolean isKnown(String qualityCode) {
        return PRODUCT_NAMES.containsKey(qualityCode);
    }
}

