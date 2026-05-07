package com.pfe.production.shared.aws.model;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;

/**
 * Configuration properties for AWS services (S3 + SQS).
 * Bound to the {@code aws.*} prefix in application.yml.
 */
@Configuration
@ConfigurationProperties(prefix = "aws")
public class AwsProperties {

    private String region = "eu-west-1";

    // S3
    private String s3Bucket = "${S3_BUCKET:production-assets}";

    // SQS queue URLs
    private String sqsCommandQueue = "${SQS_COMMAND_QUEUE:}";
    private String sqsEventQueue = "${SQS_EVENT_QUEUE:}";
    private String sqsDeadLetterQueue = "${SQS_DEAD_LETTER_QUEUE:}";

    public String getRegion() {
        return region;
    }

    public void setRegion(String region) {
        this.region = region;
    }

    public String getS3Bucket() {
        return s3Bucket;
    }

    public void setS3Bucket(String s3Bucket) {
        this.s3Bucket = s3Bucket;
    }

    public String getSqsCommandQueue() {
        return sqsCommandQueue;
    }

    public void setSqsCommandQueue(String sqsCommandQueue) {
        this.sqsCommandQueue = sqsCommandQueue;
    }

    public String getSqsEventQueue() {
        return sqsEventQueue;
    }

    public void setSqsEventQueue(String sqsEventQueue) {
        this.sqsEventQueue = sqsEventQueue;
    }

    public String getSqsDeadLetterQueue() {
        return sqsDeadLetterQueue;
    }

    public void setSqsDeadLetterQueue(String sqsDeadLetterQueue) {
        this.sqsDeadLetterQueue = sqsDeadLetterQueue;
    }
}

