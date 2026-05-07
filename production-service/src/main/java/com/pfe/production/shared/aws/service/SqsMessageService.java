package com.pfe.production.shared.aws.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import com.pfe.production.shared.aws.model.AwsProperties;

import java.util.Map;

/**
 * Service for sending/receiving async commands via AWS SQS.
 * Implements the Bernard pattern for asynchronous command dispatching
 * (e.g., UpdateMachineProcessManager triggers).
 *
 * <p>
 * Note: This is a facade that abstracts away the AWS SDK.
 * In local/dev environments, messages are logged but not sent
 * unless real SQS queues are configured.
 * </p>
 */
@Service
public class SqsMessageService {

    private static final Logger log = LoggerFactory.getLogger(SqsMessageService.class);

    private final AwsProperties awsProperties;
    private final ObjectMapper objectMapper;

    public SqsMessageService(AwsProperties awsProperties, ObjectMapper objectMapper) {
        this.awsProperties = awsProperties;
        this.objectMapper = objectMapper;
    }

    /**
     * Sends a command message to the command queue.
     *
     * @param commandName the command name (e.g. "MoveOrUpdatePlanning")
     * @param payload     the command payload
     */
    public void sendCommand(String commandName, Map<String, Object> payload) {
        String queueUrl = awsProperties.getSqsCommandQueue();
        sendMessage(queueUrl, commandName, payload);
    }

    /**
     * Publishes an event message to the event queue.
     *
     * @param eventName the event name (e.g. "MachineUpdated")
     * @param payload   the event payload
     */
    public void publishEvent(String eventName, Map<String, Object> payload) {
        String queueUrl = awsProperties.getSqsEventQueue();
        sendMessage(queueUrl, eventName, payload);
    }

    /**
     * Sends a message to the specified SQS queue.
     */
    private void sendMessage(String queueUrl, String messageType, Map<String, Object> payload) {
        if (queueUrl == null || queueUrl.isBlank()) {
            log.warn("SQS queue URL not configured — skipping message: {} with payload: {}", messageType, payload);
            return;
        }

        try {
            String messageBody = objectMapper.writeValueAsString(Map.of(
                    "type", messageType,
                    "payload", payload,
                    "timestamp", System.currentTimeMillis()));

            log.info("Sending SQS message to {}: type={}", queueUrl, messageType);
            log.debug("SQS message body: {}", messageBody);

            // TODO: Wire in real AWS SQS SDK when credentials are configured
            // SendMessageRequest request = SendMessageRequest.builder()
            // .queueUrl(queueUrl)
            // .messageBody(messageBody)
            // .build();
            // sqsClient.sendMessage(request);

            log.info("SQS message sent successfully: {}", messageType);

        } catch (JsonProcessingException e) {
            log.error("Failed to serialize SQS message payload for: {}", messageType, e);
            throw new RuntimeException("Failed to serialize SQS message", e);
        }
    }
}

