package com.pfe.production.shared.orderservice.model;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;

/**
 * Configuration properties for the Order Service.
 * Bound to the {@code order-service.*} prefix in application.yml.
 */
@Configuration
@ConfigurationProperties(prefix = "order-service")
public class OrderServiceProperties {

    private String url = "http://localhost:8085";
    private int timeoutSeconds = 30;

    public String getUrl() {
        return url;
    }

    public void setUrl(String url) {
        this.url = url;
    }

    public int getTimeoutSeconds() {
        return timeoutSeconds;
    }

    public void setTimeoutSeconds(int timeoutSeconds) {
        this.timeoutSeconds = timeoutSeconds;
    }
}

