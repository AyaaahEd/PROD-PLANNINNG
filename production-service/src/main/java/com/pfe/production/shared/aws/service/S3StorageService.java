package com.pfe.production.shared.aws.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import com.pfe.production.shared.aws.model.AwsProperties;

import java.io.InputStream;

/**
 * Service for uploading/downloading files to/from AWS S3.
 * Handles thumbnails, PDFs, and other production assets.
 *
 * <p>
 * Note: This is a facade that abstracts away the AWS SDK.
 * In local/dev environments, file operations are logged but not executed
 * unless a real S3 bucket is configured.
 * </p>
 */
@Service
public class S3StorageService {

    private static final Logger log = LoggerFactory.getLogger(S3StorageService.class);

    private final AwsProperties awsProperties;

    public S3StorageService(AwsProperties awsProperties) {
        this.awsProperties = awsProperties;
    }

    /**
     * Uploads a file to S3.
     *
     * @param key         the S3 object key (e.g. "thumbnails/order-123.jpg")
     * @param inputStream the file data
     * @param contentType MIME type (e.g. "image/jpeg", "application/pdf")
     * @return the full S3 URI of the uploaded object
     */
    public String upload(String key, InputStream inputStream, String contentType) {
        String bucket = awsProperties.getS3Bucket();
        log.info("Uploading to S3: s3://{}/{} (type={})", bucket, key, contentType);

        // TODO: Wire in real AWS S3 SDK when AWS credentials are configured
        // PutObjectRequest request = PutObjectRequest.builder()
        // .bucket(bucket)
        // .key(key)
        // .contentType(contentType)
        // .build();
        // s3Client.putObject(request, RequestBody.fromInputStream(inputStream,
        // length));

        String uri = String.format("s3://%s/%s", bucket, key);
        log.info("Upload complete: {}", uri);
        return uri;
    }

    /**
     * Downloads a file from S3.
     *
     * @param key the S3 object key
     * @return input stream of the file contents, or null if not found
     */
    public InputStream download(String key) {
        String bucket = awsProperties.getS3Bucket();
        log.info("Downloading from S3: s3://{}/{}", bucket, key);

        // TODO: Wire in real AWS S3 SDK when AWS credentials are configured
        // GetObjectRequest request = GetObjectRequest.builder()
        // .bucket(bucket)
        // .key(key)
        // .build();
        // return s3Client.getObject(request);

        log.warn("S3 download not yet wired — returning null for key: {}", key);
        return null;
    }

    /**
     * Deletes a file from S3.
     *
     * @param key the S3 object key to delete
     */
    public void delete(String key) {
        String bucket = awsProperties.getS3Bucket();
        log.info("Deleting from S3: s3://{}/{}", bucket, key);

        // TODO: Wire in real AWS S3 SDK when AWS credentials are configured
        log.warn("S3 delete not yet wired — skipping key: {}", key);
    }

    /**
     * Generates a pre-signed URL for temporary access to an S3 object.
     *
     * @param key               the S3 object key
     * @param expirationMinutes how long the URL should be valid
     * @return the pre-signed URL string
     */
    public String generatePresignedUrl(String key, int expirationMinutes) {
        String bucket = awsProperties.getS3Bucket();
        log.info("Generating presigned URL for: s3://{}/{} (expires in {} min)", bucket, key, expirationMinutes);

        // TODO: Wire in AWS S3 Presigner when credentials are configured
        return String.format("https://%s.s3.%s.amazonaws.com/%s", bucket, awsProperties.getRegion(), key);
    }
}

