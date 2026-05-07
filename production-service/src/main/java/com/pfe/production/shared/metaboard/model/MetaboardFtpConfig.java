package com.pfe.production.shared.metaboard.model;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;

/**
 * Configuration properties for the Metaboard FTP connection.
 * Bound to the {@code metaboard.ftp.*} prefix in application.yml.
 */
@Configuration
@ConfigurationProperties(prefix = "metaboard.ftp")
public class MetaboardFtpConfig {

    private String host = "ftp.metaboard.example.com";
    private int port = 21;
    private String user = "admin";
    private String password = "changeme";
    private String remoteDir = "/output";
    private String processedDir = "/processed";
    private String localTempDir = System.getProperty("java.io.tmpdir") + "/metaboard-sync";

    public String getHost() {
        return host;
    }

    public void setHost(String host) {
        this.host = host;
    }

    public int getPort() {
        return port;
    }

    public void setPort(int port) {
        this.port = port;
    }

    public String getUser() {
        return user;
    }

    public void setUser(String user) {
        this.user = user;
    }

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }

    public String getRemoteDir() {
        return remoteDir;
    }

    public void setRemoteDir(String remoteDir) {
        this.remoteDir = remoteDir;
    }

    public String getProcessedDir() {
        return processedDir;
    }

    public void setProcessedDir(String processedDir) {
        this.processedDir = processedDir;
    }

    public String getLocalTempDir() {
        return localTempDir;
    }

    public void setLocalTempDir(String localTempDir) {
        this.localTempDir = localTempDir;
    }
}

