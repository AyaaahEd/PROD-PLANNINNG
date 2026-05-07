package com.pfe.production.shared.config.controller;

import com.pfe.production.domain.form.model.Form;
import com.pfe.production.domain.orderitem.model.OrderItem;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.pfe.production.shared.config.service.TestDataGenerator;

import java.util.Map;

/**
 * Admin endpoints for test data generation and system health.
 * Only intended for local/dev use.
 */
@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final TestDataGenerator testDataGenerator;

    public AdminController(TestDataGenerator testDataGenerator) {
        this.testDataGenerator = testDataGenerator;
    }

    /**
     * Generate a single fake form + order item.
     * Equivalent: {@code php bin/fake/metaboard.php}
     */
    @PostMapping("/test-data/form")
    public ResponseEntity<Map<String, Object>> generateFakeForm() {
        Form form = testDataGenerator.generateFakeForm();
        return ResponseEntity.ok(Map.of(
                "message", "Fake form generated",
                "formId", form.getId(),
                "formNumber", form.getFormNumber()));
    }

    /**
     * Generate a fake reprint.
     * Equivalent: {@code php bin/fake/metaboard.php true IPO_123 5}
     */
    @PostMapping("/test-data/reprint")
    public ResponseEntity<Map<String, Object>> generateFakeReprint(
            @RequestBody Map<String, Object> payload) {
        String poNumber = (String) payload.getOrDefault("poNumber", "IPO_999999");
        int quantity = payload.containsKey("quantity")
                ? ((Number) payload.get("quantity")).intValue()
                : 1;

        OrderItem item = testDataGenerator.generateFakeReprint(poNumber, quantity);
        return ResponseEntity.ok(Map.of(
                "message", "Fake reprint generated",
                "orderItemId", item.getId(),
                "poNumber", poNumber));
    }

    /**
     * Generate bulk test data.
     * Equivalent: {@code php bin/test.php}
     */
    @PostMapping("/test-data/bulk")
    public ResponseEntity<Map<String, Object>> generateBulkData(
            @RequestBody Map<String, Object> payload) {
        int count = payload.containsKey("count")
                ? ((Number) payload.get("count")).intValue()
                : 10;

        int created = testDataGenerator.generateBulkTestData(count);
        return ResponseEntity.ok(Map.of(
                "message", "Bulk test data generated",
                "count", created));
    }
}


