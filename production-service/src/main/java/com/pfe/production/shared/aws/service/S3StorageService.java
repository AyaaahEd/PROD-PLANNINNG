package com.pfe.production.shared.aws.service;

import com.pfe.production.shared.aws.model.AwsProperties;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.DeleteObjectRequest;
import software.amazon.awssdk.services.s3.model.GetObjectRequest;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;

import java.io.InputStream;

@Service
public class S3StorageService {

    private static final Logger log = LoggerFactory.getLogger(S3StorageService.class);

    private final S3Client s3Client;
    private final AwsProperties awsProperties;

    public S3StorageService(S3Client s3Client, AwsProperties awsProperties) {
        this.s3Client = s3Client;
        this.awsProperties = awsProperties;
    }

    public String upload(String key, InputStream inputStream, String contentType) {
        return upload(key, inputStream, contentType, -1);
    }

    public String upload(String key, InputStream inputStream, String contentType, long length) {
        String bucket = awsProperties.getS3Bucket();
        log.info("Uploading to S3: s3://{}/{} (type={}, size={})", bucket, key, contentType, length);

        try {
            PutObjectRequest request = PutObjectRequest.builder()
                    .bucket(bucket)
                    .key(key)
                    .contentType(contentType)
                    .build();

            RequestBody requestBody;
            if (length >= 0) {
                requestBody = RequestBody.fromInputStream(inputStream, length);
            } else {
                // If length is unknown, read all bytes (careful with memory, but usually these are small thumbnails)
                requestBody = RequestBody.fromBytes(inputStream.readAllBytes());
            }

            s3Client.putObject(request, requestBody);

            String uri = String.format("s3://%s/%s", bucket, key);
            log.info("Upload complete: {}", uri);
            return uri;
        } catch (Exception e) {
            log.error("Failed to upload to S3: {}", e.getMessage(), e);
            throw new RuntimeException("S3 upload failed", e);
        }
    }

    public InputStream download(String key) {
        String bucket = awsProperties.getS3Bucket();
        log.info("Downloading from S3: s3://{}/{}", bucket, key);

        try {
            GetObjectRequest request = GetObjectRequest.builder()
                    .bucket(bucket)
                    .key(key)
                    .build();

            return s3Client.getObject(request);
        } catch (Exception e) {
            log.error("Failed to download from S3: {}", e.getMessage(), e);
            return null;
        }
    }

    public void delete(String key) {
        String bucket = awsProperties.getS3Bucket();
        log.info("Deleting from S3: s3://{}/{}", bucket, key);

        try {
            DeleteObjectRequest request = DeleteObjectRequest.builder()
                    .bucket(bucket)
                    .key(key)
                    .build();

            s3Client.deleteObject(request);
        } catch (Exception e) {
            log.error("Failed to delete from S3: {}", e.getMessage(), e);
        }
    }
}
