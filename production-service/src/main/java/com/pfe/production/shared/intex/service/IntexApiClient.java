package com.pfe.production.shared.intex.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import com.pfe.production.shared.intex.model.IntexProperties;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * REST client for the INTEX inventory management system.
 * Exchanges: orders (IPO/IKO), roll stock, promise dates, order completion.
 */
@Service
public class IntexApiClient {

    private static final Logger log = LoggerFactory.getLogger(IntexApiClient.class);

    private final WebClient webClient;
    private final int timeoutSeconds;

    public IntexApiClient(WebClient.Builder webClientBuilder, IntexProperties properties) {
        this.webClient = webClientBuilder
                .baseUrl(properties.getUrl())
                .build();
        this.timeoutSeconds = properties.getTimeoutSeconds();
    }

    /**
     * Fetches order details from INTEX by purchase order number (IPO/IKO).
     */
    public Map<String, Object> getOrder(String poNumber) {
        log.info("Fetching order from INTEX: {}", poNumber);
        return webClient.get()
                .uri("/api/orders/{poNumber}", poNumber)
                .accept(MediaType.APPLICATION_JSON)
                .retrieve()
                .bodyToMono(new ParameterizedTypeReference<Map<String, Object>>() {
                })
                .timeout(Duration.ofSeconds(timeoutSeconds))
                .block();
    }

    /**
     * Queries current roll stock levels from INTEX.
     */
    public List<Map<String, Object>> getRollStock(String qualityCode) {
        log.info("Querying roll stock for quality: {}", qualityCode);
        return webClient.get()
                .uri(uriBuilder -> uriBuilder
                        .path("/api/rolls/stock")
                        .queryParam("quality", qualityCode)
                        .build())
                .accept(MediaType.APPLICATION_JSON)
                .retrieve()
                .bodyToMono(new ParameterizedTypeReference<List<Map<String, Object>>>() {
                })
                .timeout(Duration.ofSeconds(timeoutSeconds))
                .block();
    }

    /**
     * Gets the promise available date for an order item from INTEX.
     */
    public LocalDateTime getPromiseDate(String poNumber) {
        log.info("Fetching promise date from INTEX for: {}", poNumber);
        Map<String, Object> response = webClient.get()
                .uri("/api/orders/{poNumber}/promise-date", poNumber)
                .accept(MediaType.APPLICATION_JSON)
                .retrieve()
                .bodyToMono(new ParameterizedTypeReference<Map<String, Object>>() {
                })
                .timeout(Duration.ofSeconds(timeoutSeconds))
                .block();

        if (response != null && response.containsKey("promiseDate")) {
            return LocalDateTime.parse(response.get("promiseDate").toString());
        }
        return null;
    }

    /**
     * Notifies INTEX that an order has been completed.
     */
    public void completeOrder(String poNumber, int producedQuantity) {
        log.info("Completing order in INTEX: {} with qty={}", poNumber, producedQuantity);
        webClient.post()
                .uri("/api/orders/{poNumber}/complete", poNumber)
                .contentType(MediaType.APPLICATION_JSON)
                .bodyValue(Map.of(
                        "poNumber", poNumber,
                        "producedQuantity", producedQuantity,
                        "completedAt", LocalDateTime.now().toString()))
                .retrieve()
                .bodyToMono(Void.class)
                .timeout(Duration.ofSeconds(timeoutSeconds))
                .block();
    }
}

