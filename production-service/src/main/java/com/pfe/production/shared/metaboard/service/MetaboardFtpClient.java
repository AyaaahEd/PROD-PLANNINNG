package com.pfe.production.shared.metaboard.service;

import org.apache.commons.net.ftp.FTP;
import org.apache.commons.net.ftp.FTPClient;
import org.apache.commons.net.ftp.FTPFile;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

import com.pfe.production.shared.metaboard.model.MetaboardFtpConfig;

import java.io.*;
import java.nio.file.*;
import java.util.ArrayList;
import java.util.List;

/**
 * FTP client for connecting to the Metaboard server
 * to download ZIP files containing print layouts.
 */
@Component
public class MetaboardFtpClient {

    private static final Logger log = LoggerFactory.getLogger(MetaboardFtpClient.class);

    private final MetaboardFtpConfig config;

    public MetaboardFtpClient(MetaboardFtpConfig config) {
        this.config = config;
    }

    /**
     * Connects to the Metaboard FTP server, downloads all .zip files
     * from the remote directory to a local temp directory.
     *
     * @return list of local paths to downloaded ZIP files
     */
    public List<Path> downloadZipFiles() {
        List<Path> downloadedFiles = new ArrayList<>();
        FTPClient ftpClient = new FTPClient();

        try {
            // Ensure local temp dir exists
            Path tempDir = Path.of(config.getLocalTempDir());
            Files.createDirectories(tempDir);

            // Connect
            ftpClient.connect(config.getHost(), config.getPort());
            ftpClient.login(config.getUser(), config.getPassword());
            ftpClient.enterLocalPassiveMode();
            ftpClient.setFileType(FTP.BINARY_FILE_TYPE);

            log.info("Connected to Metaboard FTP: {}:{}", config.getHost(), config.getPort());

            // List ZIP files
            FTPFile[] files = ftpClient.listFiles(config.getRemoteDir());
            if (files == null || files.length == 0) {
                log.debug("No files found in FTP directory: {}", config.getRemoteDir());
                return downloadedFiles;
            }

            for (FTPFile ftpFile : files) {
                if (!ftpFile.isFile() || !ftpFile.getName().toLowerCase().endsWith(".zip")) {
                    continue;
                }

                String remotePath = config.getRemoteDir() + "/" + ftpFile.getName();
                Path localPath = tempDir.resolve(ftpFile.getName());

                log.info("Downloading: {} → {}", remotePath, localPath);

                try (OutputStream outputStream = new BufferedOutputStream(
                        new FileOutputStream(localPath.toFile()))) {
                    boolean success = ftpClient.retrieveFile(remotePath, outputStream);
                    if (success) {
                        downloadedFiles.add(localPath);
                        log.info("Downloaded successfully: {}", ftpFile.getName());
                    } else {
                        log.warn("Failed to download: {}", ftpFile.getName());
                    }
                }
            }

        } catch (IOException e) {
            log.error("FTP error during download", e);
        } finally {
            disconnect(ftpClient);
        }

        return downloadedFiles;
    }

    /**
     * Moves a processed file on the FTP server from the remote dir
     * to the processed dir.
     *
     * @param filename the filename to move (e.g. "form_001.zip")
     */
    public void moveToProcessed(String filename) {
        FTPClient ftpClient = new FTPClient();

        try {
            ftpClient.connect(config.getHost(), config.getPort());
            ftpClient.login(config.getUser(), config.getPassword());
            ftpClient.enterLocalPassiveMode();

            // Ensure processed dir exists
            ftpClient.makeDirectory(config.getProcessedDir());

            String from = config.getRemoteDir() + "/" + filename;
            String to = config.getProcessedDir() + "/" + filename;

            boolean moved = ftpClient.rename(from, to);
            if (moved) {
                log.info("Moved on FTP: {} → {}", from, to);
            } else {
                log.warn("Failed to move on FTP: {} → {}", from, to);
            }

        } catch (IOException e) {
            log.error("FTP error during move for file: {}", filename, e);
        } finally {
            disconnect(ftpClient);
        }
    }

    private void disconnect(FTPClient ftpClient) {
        try {
            if (ftpClient.isConnected()) {
                ftpClient.logout();
                ftpClient.disconnect();
            }
        } catch (IOException e) {
            log.warn("Error disconnecting from FTP", e);
        }
    }
}

