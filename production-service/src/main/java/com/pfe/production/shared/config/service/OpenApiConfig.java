package com.pfe.production.shared.config.service;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI productionPlanningOpenAPI() {
        return new OpenAPI()
                .info(new Info().title("Production Planning API")
                        .description("API for managing production planning, jobs, machines, and forms.")
                        .version("v1.0"));
    }
}

