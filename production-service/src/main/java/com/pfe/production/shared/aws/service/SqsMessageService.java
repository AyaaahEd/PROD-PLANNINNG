package com.pfe.production.shared.aws.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.pfe.production.shared.aws.model.AwsProperties;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import software.amazon.awssdk.services.sqs.SqsClient;
import software.amazon.awssdk.services.sqs.model.SendMessageRequest;

import java.util.Map;

@Service
public class SqsMessageService {

    private static final Logger log = LoggerFactory.getLogger(SqsMessageService.class);

    private final SqsClient sqsClient;
    private final AwsProperties awsProperties;
    private final ObjectMapper objectMapper;

    public SqsMessageService(SqsClient sqsClient, AwsProperties awsProperties, ObjectMapper objectMapper) {
        this.sqsClient = sqsClient;
        this.awsProperties = awsProperties;
        this.objectMapper = objectMapper;
    }

    public void sendCommand(String commandName, Map<String, Object> payload) {
        String queueUrl = awsProperties.getSqsCommandQueue();
        sendMessage(queueUrl, commandName, payload);
    }

    public void publishEvent(String eventName, Map<String, Object> payload) {
        String queueUrl = awsProperties.getSqsEventQueue();
        sendMessage(queueUrl, eventName, payload);
    }

    private void sendMessage(String queueUrl, String messageType, Map<String, Object> payload) {
        if (queueUrl == null || queueUrl.isBlank() || queueUrl.equals("none")) {
            log.warn("SQS queue URL not configured or set to 'none' — skipping message: {} with payload: {}", messageType, payload);
            return;
        }

        try {
            String messageBody = objectMapper.writeValueAsString(Map.of(
                    "type", messageType,
                    "payload", payload,
                    "timestamp", System.currentTimeMillis()));

            log.info("Sending SQS message to {}: type={}", queueUrl, messageType);

            SendMessageRequest request = SendMessageRequest.builder()
                    .queueUrl(queueUrl)
                    .messageBody(messageBody)
                    .build();

            sqsClient.sendMessage(request);

            log.info("SQS message sent successfully: {}", messageType);

        } catch (JsonProcessingException e) {
            log.error("Failed to serialize SQS message payload for: {}", messageType, e);
            throw new RuntimeException("Failed to serialize SQS message", e);
        } catch (Exception e) {
            log.error("Failed to send SQS message: {}", e.getMessage(), e);
        }
    }
}
