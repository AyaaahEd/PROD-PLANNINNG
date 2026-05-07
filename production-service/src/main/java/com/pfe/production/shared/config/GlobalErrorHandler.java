package com.pfe.production.shared.config;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.util.Map;

@RestControllerAdvice
public class GlobalErrorHandler {

    @ExceptionHandler(Exception.class)
    public ResponseEntity<Map<String, Object>> handle(Exception e) {

        return ResponseEntity.internalServerError()
                .body(Map.of(
                        "message", e.getMessage() != null ? e.getMessage() : "Unknown error",
                        "type", e.getClass().getSimpleName()
                ));
    }
}
