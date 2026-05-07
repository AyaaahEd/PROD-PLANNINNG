package com.pfe.production.shared.config.service;

import com.pfe.production.shared.metaboard.service.MetaboardFtpClient;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.nio.file.Path;
import java.util.List;

/**
 * Background sync scheduler — Spring Boot equivalent of the legacy
 * PHP projection scripts and sync daemons.
 *
 * <pre>
 * Replaces:
 *   bin/synchro_form_from_metaboard.php  → syncFromMetaboard()   every 5 min
 *   bin/synchro_roll_in_from_intex.php   → syncRollsFromIntex()  every 10 min
 *   bin/queue_consume*.php               → handled by SQS/Bernard
 *   bin/*_projection.php                 → handled by MongoDB change streams / Spring events
 * </pre>
 */
@Component
@EnableScheduling
public class SyncScheduler {

    private static final Logger log = LoggerFactory.getLogger(SyncScheduler.class);

    private final MetaboardFtpClient metaboardFtpClient;

    @Value("${metaboard.sync.enabled:false}")
    private boolean metaboardSyncEnabled;

    public SyncScheduler(MetaboardFtpClient metaboardFtpClient) {
        this.metaboardFtpClient = metaboardFtpClient;
    }

    /**
     * Syncs forms from Metaboard FTP every 5 minutes.
     * Downloads ZIP files → extracts → processes form data.
     */
    @Scheduled(fixedDelayString = "${metaboard.sync.interval-ms:300000}", initialDelay = 30000)
    public void syncFromMetaboard() {
        if (!metaboardSyncEnabled) {
            return;
        }

        log.info("Starting Metaboard FTP sync...");
        try {
            List<Path> downloaded = metaboardFtpClient.downloadZipFiles();
            if (downloaded.isEmpty()) {
                log.debug("No new files from Metaboard");
                return;
            }

            log.info("Downloaded {} ZIP files from Metaboard", downloaded.size());

            for (Path zipFile : downloaded) {
                try {
                    processMetaboardZip(zipFile);
                } catch (Exception e) {
                    log.error("Failed to process Metaboard ZIP: {}", zipFile, e);
                }
            }
        } catch (Exception e) {
            log.error("Metaboard sync failed", e);
        }
    }

    /**
     * Syncs roll-in data from INTEX every 10 minutes.
     */
    @Scheduled(fixedDelayString = "${intex.sync.interval-ms:600000}", initialDelay = 60000)
    public void syncRollsFromIntex() {
        log.debug("INTEX roll sync: stub (will connect when INTEX service is available)");
        // TODO: Call IntexApiClient.getRollStock() and update RollIn collection
    }

    /**
     * Processes a single Metaboard ZIP file.
     * Extracts form data, images, and order item links.
     */
    private void processMetaboardZip(Path zipFile) {
        log.info("Processing Metaboard ZIP: {}", zipFile.getFileName());

        // TODO: Extract ZIP → parse XML/JSON → create Form + FormVersion + Jobs
        // This would call:
        // formService.createForm(...)
        // formVersionService.createVersion(...)
        // jobService.createJob(...)

        // Move processed file
        try {
            metaboardFtpClient.moveToProcessed(zipFile.getFileName().toString());
            log.info("Moved to processed: {}", zipFile.getFileName());
        } catch (Exception e) {
            log.warn("Could not move file to processed: {}", zipFile.getFileName(), e);
        }
    }
}


