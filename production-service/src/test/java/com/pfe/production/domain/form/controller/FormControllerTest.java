package com.pfe.production.domain.form.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.pfe.production.domain.form.dto.CreateFormRequest;
import com.pfe.production.domain.form.model.Form;
import com.pfe.production.domain.form.service.FormService;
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

import java.util.List;
import java.util.Optional;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(FormController.class)
@AutoConfigureMockMvc
class FormControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private FormService formService;

    @Autowired
    private ObjectMapper objectMapper;

    private Form form;
    private CreateFormRequest createFormRequest;

    @BeforeEach
    void setUp() {
        form = new Form();
        form.setId("form-1");
        form.setFormNumber("F-001");
        form.setDeleted(false);

        Form.FileMeta thumbnail = new Form.FileMeta();
        thumbnail.setPath("thumb.png");
        Form.Size size = new Form.Size();
        size.setWidth(100.0);
        size.setHeight(200.0);
        Form.CapacityTime capacityTime = new Form.CapacityTime();
        capacityTime.setPrintingTime(10);
        Form.Step step = new Form.Step();
        step.setName("Printing");
        Form.ConfigurationProperty prop = new Form.ConfigurationProperty();
        prop.setType("Quality");
        prop.setCode("HQ");

        createFormRequest = new CreateFormRequest(
                thumbnail, 1, size, capacityTime, List.of(step), List.of("item1"), List.of(prop), false
        );
    }

    @Test
    @DisplayName("POST /api/production/forms - Success")
    @WithMockUser
    void createForm_Success() throws Exception {
        when(formService.createForm(any(CreateFormRequest.class))).thenReturn(form);

        mockMvc.perform(post("/api/production/forms")
                  .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(createFormRequest)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value("form-1"))
                .andExpect(jsonPath("$.formNumber").value("F-001"));
    }

    @Test
    @DisplayName("GET /api/production/forms - Success")
    @WithMockUser
    void getAllForms_Success() throws Exception {
        when(formService.getAllForms()).thenReturn(List.of(form));

        mockMvc.perform(get("/api/production/forms"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value("form-1"));
    }

    @Test
    @DisplayName("GET /api/production/forms/{id} - Success")
    @WithMockUser
    void getFormById_Success() throws Exception {
        when(formService.getFormById("form-1")).thenReturn(Optional.of(form));

        mockMvc.perform(get("/api/production/forms/form-1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value("form-1"));
    }

    @Test
    @DisplayName("GET /api/production/forms/{id} - Not Found")
    @WithMockUser
    void getFormById_NotFound() throws Exception {
        when(formService.getFormById("unknown")).thenReturn(Optional.empty());

        mockMvc.perform(get("/api/production/forms/unknown"))
                .andExpect(status().isNotFound());
    }

    @Test
    @DisplayName("DELETE /api/production/forms/{id} - Success")
    @WithMockUser
    void deleteForm_Success() throws Exception {
        mockMvc.perform(delete("/api/production/forms/form-1").with(csrf()))
                .andExpect(status().isNoContent());
    }
}
