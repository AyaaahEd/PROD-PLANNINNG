package com.pfe.production.shared.intex.model;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;

/**
 * Configuration properties for the INTEX inventory management system.
 * Bound to the {@code intex.*} prefix in application.yml.
 */
@Configuration
@ConfigurationProperties(prefix = "intex")
public class IntexProperties {

    private String url = "http://localhost:8090";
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

