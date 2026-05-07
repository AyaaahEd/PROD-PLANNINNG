package com.pfe.production.shared.configservice.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import com.pfe.production.shared.configservice.model.ConfigServiceProperties;

import java.time.Duration;
import java.util.List;
import java.util.Map;

/**
 * REST client for the Configuration Service.
 * Exchanges: quality/border/material properties.
 */
@Service
public class ConfigurationServiceClient {

    private static final Logger log = LoggerFactory.getLogger(ConfigurationServiceClient.class);

    private final WebClient webClient;
    private final int timeoutSeconds;

    public ConfigurationServiceClient(WebClient.Builder webClientBuilder, ConfigServiceProperties properties) {
        this.webClient = webClientBuilder
                .baseUrl(properties.getUrl())
                .build();
        this.timeoutSeconds = properties.getTimeoutSeconds();
    }

    /**
     * Fetches quality properties by quality code.
     */
    public Map<String, Object> getQualityProperties(String qualityCode) {
        log.info("Fetching quality properties for: {}", qualityCode);
        return webClient.get()
                .uri("/api/qualities/{code}", qualityCode)
                .accept(MediaType.APPLICATION_JSON)
                .retrieve()
                .bodyToMono(new ParameterizedTypeReference<Map<String, Object>>() {
                })
                .timeout(Duration.ofSeconds(timeoutSeconds))
                .block();
    }

    /**
     * Fetches border properties by border code.
     */
    public Map<String, Object> getBorderProperties(String borderCode) {
        log.info("Fetching border properties for: {}", borderCode);
        return webClient.get()
                .uri("/api/borders/{code}", borderCode)
                .accept(MediaType.APPLICATION_JSON)
                .retrieve()
                .bodyToMono(new ParameterizedTypeReference<Map<String, Object>>() {
                })
                .timeout(Duration.ofSeconds(timeoutSeconds))
                .block();
    }

    /**
     * Fetches material properties by material code.
     */
    public Map<String, Object> getMaterialProperties(String materialCode) {
        log.info("Fetching material properties for: {}", materialCode);
        return webClient.get()
                .uri("/api/materials/{code}", materialCode)
                .accept(MediaType.APPLICATION_JSON)
                .retrieve()
                .bodyToMono(new ParameterizedTypeReference<Map<String, Object>>() {
                })
                .timeout(Duration.ofSeconds(timeoutSeconds))
                .block();
    }

    /**
     * Fetches all available configuration properties for product customization.
     */
    public List<Map<String, Object>> getAllConfigurationProperties() {
        log.info("Fetching all configuration properties");
        return webClient.get()
                .uri("/api/configurations")
                .accept(MediaType.APPLICATION_JSON)
                .retrieve()
                .bodyToMono(new ParameterizedTypeReference<List<Map<String, Object>>>() {
                })
                .timeout(Duration.ofSeconds(timeoutSeconds))
                .block();
    }
}

