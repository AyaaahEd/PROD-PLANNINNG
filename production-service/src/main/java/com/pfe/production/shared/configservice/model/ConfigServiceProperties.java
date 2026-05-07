package com.pfe.production.shared.configservice.model;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;

/**
 * Configuration properties for the Configuration Service.
 * Bound to the {@code configuration-service.*} prefix in application.yml.
 */
@Configuration
@ConfigurationProperties(prefix = "configuration-service")
public class ConfigServiceProperties {

    private String url = "http://localhost:8086";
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

