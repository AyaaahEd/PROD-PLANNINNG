package com.pfe.production.shared.orderservice.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import com.pfe.production.shared.orderservice.model.OrderServiceProperties;

import java.time.Duration;
import java.util.Map;

/**
 * REST client for the Order Service.
 * Exchanges: order details (PCC/PYM), status updates, reprints.
 */
@Service
public class OrderServiceClient {

    private static final Logger log = LoggerFactory.getLogger(OrderServiceClient.class);

    private final WebClient webClient;
    private final int timeoutSeconds;

    public OrderServiceClient(WebClient.Builder webClientBuilder, OrderServiceProperties properties) {
        this.webClient = webClientBuilder
                .baseUrl(properties.getUrl())
                .build();
        this.timeoutSeconds = properties.getTimeoutSeconds();
    }

    /**
     * Fetches order details from the Order Service by order number.
     */
    public Map<String, Object> getOrderDetails(String orderNumber) {
        log.info("Fetching order details: {}", orderNumber);
        return webClient.get()
                .uri("/api/orders/{orderNumber}", orderNumber)
                .accept(MediaType.APPLICATION_JSON)
                .retrieve()
                .bodyToMono(new ParameterizedTypeReference<Map<String, Object>>() {
                })
                .timeout(Duration.ofSeconds(timeoutSeconds))
                .block();
    }

    /**
     * Pushes a status update for an order item back to the Order Service.
     */
    public void pushStatusUpdate(String orderItemId, String status) {
        log.info("Pushing status update for item {}: {}", orderItemId, status);
        webClient.put()
                .uri("/api/order-items/{id}/status", orderItemId)
                .contentType(MediaType.APPLICATION_JSON)
                .bodyValue(Map.of("status", status))
                .retrieve()
                .bodyToMono(Void.class)
                .timeout(Duration.ofSeconds(timeoutSeconds))
                .block();
    }

    /**
     * Pushes a reprint request to the Order Service, which forwards to Metaboard.
     */
    public void pushReprint(String orderItemId, String reason) {
        log.info("Pushing reprint request for item {}: {}", orderItemId, reason);
        webClient.post()
                .uri("/api/order-items/{id}/reprint", orderItemId)
                .contentType(MediaType.APPLICATION_JSON)
                .bodyValue(Map.of(
                        "orderItemId", orderItemId,
                        "reason", reason))
                .retrieve()
                .bodyToMono(Void.class)
                .timeout(Duration.ofSeconds(timeoutSeconds))
                .block();
    }
}

