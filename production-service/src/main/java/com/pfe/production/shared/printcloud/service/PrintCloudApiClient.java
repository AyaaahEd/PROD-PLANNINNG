package com.pfe.production.shared.printcloud.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.pfe.production.shared.config.model.PrintCloudProperties;
import com.pfe.production.shared.printcloud.dto.PrintCloudFormPayload;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.MediaType;
import org.springframework.http.client.MultipartBodyBuilder;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.reactive.function.BodyInserters;
import org.springframework.web.reactive.function.client.WebClient;

import java.io.IOException;
import java.util.Map;

/**
 * HTTP client for the PrintCloud Multipart Form Import API.
 * Uses Spring WebClient to POST multipart/form-data requests
 * containing a JSON payload, form image, and per-item images.
 */
@Service
public class PrintCloudApiClient {

    private static final Logger log = LoggerFactory.getLogger(PrintCloudApiClient.class);
    private static final String IMPORT_FORMS_PATH = "/pp/api/import/forms";

    private final WebClient webClient;
    private final ObjectMapper objectMapper;

    public PrintCloudApiClient(WebClient.Builder webClientBuilder, PrintCloudProperties properties,
            ObjectMapper objectMapper) {
        this.webClient = webClientBuilder
                .baseUrl(properties.getBaseUrl())
                // .filter(logRequest())
                .build();
        this.objectMapper = objectMapper;
    }

    /**
     * Sends a form import request to PrintCloud.
     *
     * @param payload         the JSON payload (form + items)
     * @param formImage       the composite form image file
     * @param orderItemImages map of component_name → image file
     * @return the raw response body from PrintCloud
     */
    public String importForm(PrintCloudFormPayload payload,
            MultipartFile formImage,
            Map<String, MultipartFile> orderItemImages) {

        String payloadJson;
        try {
            payloadJson = objectMapper.writeValueAsString(payload);
        } catch (JsonProcessingException e) {
            throw new RuntimeException("Failed to serialize PrintCloud payload to JSON", e);
        }

        log.info("Sending form import to PrintCloud for form_number={}", payload.getForm().getFormNumber());
        log.debug("Payload JSON: {}", payloadJson);

        MultipartBodyBuilder builder = new MultipartBodyBuilder();

        // 1. JSON payload part
        builder.part("payload", payloadJson)
                .contentType(MediaType.APPLICATION_JSON);

        // 2. Form image part
        if (formImage != null && !formImage.isEmpty()) {
            try {
                builder.part("form_image", new ByteArrayResource(formImage.getBytes()) {
                    @Override
                    public String getFilename() {
                        return formImage.getOriginalFilename();
                    }
                }).contentType(MediaType.parseMediaType(
                        formImage.getContentType() != null ? formImage.getContentType() : "image/jpeg"));
            } catch (IOException e) {
                throw new RuntimeException("Failed to read form image bytes", e);
            }
        }

        // 3. Order item image parts
        if (orderItemImages != null) {
            for (Map.Entry<String, MultipartFile> entry : orderItemImages.entrySet()) {
                String componentName = entry.getKey();
                MultipartFile file = entry.getValue();
                if (file != null && !file.isEmpty()) {
                    try {
                        builder.part("order_item_images[" + componentName + "]",
                                new ByteArrayResource(file.getBytes()) {
                                    @Override
                                    public String getFilename() {
                                        return file.getOriginalFilename();
                                    }
                                }).contentType(MediaType.parseMediaType(
                                        file.getContentType() != null ? file.getContentType() : "image/jpeg"));
                    } catch (IOException e) {
                        throw new RuntimeException(
                                "Failed to read image bytes for component: " + componentName, e);
                    }
                }
            }
        }

        String response = webClient.post()
                .uri(IMPORT_FORMS_PATH)
                .contentType(MediaType.MULTIPART_FORM_DATA)
                .body(BodyInserters.fromMultipartData(builder.build()))
                .retrieve()
                .bodyToMono(String.class)
                .block();

        log.info("PrintCloud import response for form_number={}: {}", payload.getForm().getFormNumber(), response);
        return response;
    }
}


