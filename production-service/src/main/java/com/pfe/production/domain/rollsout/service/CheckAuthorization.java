package com.pfe.production.domain.rollsout.service;

import org.springframework.stereotype.Service;

@Service
public class CheckAuthorization {
    public boolean check(String userId, String resource, String action) {
        // Business logic to check authorization
        return true;
    }
}
