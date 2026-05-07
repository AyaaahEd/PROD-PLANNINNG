package com.pfe.production.domain.formversion.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.pfe.production.domain.formversion.dto.BulkCreateFormVersionRequest;
import com.pfe.production.domain.formversion.dto.BulkFormVersionResult;
import com.pfe.production.domain.formversion.dto.CreateFormVersionRequest;
import com.pfe.production.domain.formversion.dto.FormVersionPlanRequest;
import com.pfe.production.domain.formversion.model.FormVersion;
import com.pfe.production.domain.formversion.service.FormVersionService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;

import java.time.LocalDateTime;
import java.util.Collections;
import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(FormVersionController.class)
@AutoConfigureMockMvc
class FormVersionControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private FormVersionService formVersionService;

    @Autowired
    private ObjectMapper objectMapper;

    private FormVersion formVersion;

    @BeforeEach
    void setUp() {
        formVersion = new FormVersion();
        formVersion.setId("v-1");
        formVersion.setFormId("form-1");
        formVersion.setFormNumber("F-001");
        formVersion.setVersionNumber(1);
        formVersion.setState(FormVersion.FormVersionState.WAITING_FOR_MANUFACTURING);
        formVersion.setDeleted(false);
    }

    @Test
    @DisplayName("POST /api/production/form-versions - Success")
    @WithMockUser
    void createVersion_Success() throws Exception {
        CreateFormVersionRequest request = new CreateFormVersionRequest("form-1", null, null, null);
        when(formVersionService.createVersion(any(CreateFormVersionRequest.class))).thenReturn(formVersion);

        mockMvc.perform(post("/api/production/form-versions")
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value("v-1"))
                .andExpect(jsonPath("$.versionNumber").value(1));
    }

    @Test
    @DisplayName("GET /api/production/form-versions - Success")
    @WithMockUser
    void getAllVersions_Success() throws Exception {
        when(formVersionService.getAllVersions()).thenReturn(List.of(formVersion));

        mockMvc.perform(get("/api/production/form-versions"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value("v-1"));
    }

    @Test
    @DisplayName("POST /api/production/form-versions/bulk - Success")
    @WithMockUser
    void bulkCreate_Success() throws Exception {
        BulkCreateFormVersionRequest request = new BulkCreateFormVersionRequest(
                List.of("form-1"), LocalDateTime.now(), "m-1", "M1", "L1", 10, null
        );
        BulkFormVersionResult result = BulkFormVersionResult.of(Collections.emptyList(), Collections.emptyList());
        when(formVersionService.bulkCreateVersions(any(BulkCreateFormVersionRequest.class))).thenReturn(result);

        mockMvc.perform(post("/api/production/form-versions/bulk")
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk());
    }

    @Test
    @DisplayName("PUT /api/production/form-versions/{id}/transition - Success")
    @WithMockUser
    void transitionToProduction_Success() throws Exception {
        mockMvc.perform(put("/api/production/form-versions/v-1/transition").with(csrf()))
                .andExpect(status().isOk());
    }

    @Test
    @DisplayName("POST /api/production/form-versions/{id}/plan - Success")
    @WithMockUser
    void planVersion_Success() throws Exception {
        FormVersionPlanRequest request = new FormVersionPlanRequest(
                "m-1", "M1", "L1", LocalDateTime.now(), "HQ", false, 100.0, 200.0, 10
        );
        when(formVersionService.planVersion(eq("v-1"), any(FormVersionPlanRequest.class))).thenReturn(formVersion);

        mockMvc.perform(post("/api/production/form-versions/v-1/plan")
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk());
    }

    @Test
    @DisplayName("DELETE /api/production/form-versions/{id} - Success")
    @WithMockUser
    void deleteVersion_Success() throws Exception {
        mockMvc.perform(delete("/api/production/form-versions/v-1").with(csrf()))
                .andExpect(status().isNoContent());
    }
}
