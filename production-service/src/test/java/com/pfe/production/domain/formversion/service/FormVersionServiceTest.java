package com.pfe.production.domain.formversion.service;

import com.pfe.production.domain.form.model.Form;
import com.pfe.production.domain.form.repository.FormRepository;
import com.pfe.production.domain.formversion.dto.BulkCreateFormVersionRequest;
import com.pfe.production.domain.formversion.dto.BulkFormVersionResult;
import com.pfe.production.domain.formversion.dto.CreateFormVersionRequest;
import com.pfe.production.domain.formversion.model.FormVersion;
import com.pfe.production.domain.formversion.repository.FormVersionRepository;
import com.pfe.production.shared.workflow.service.PlanningService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.Collections;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class FormVersionServiceTest {

    @Mock
    private FormVersionRepository formVersionRepository;

    @Mock
    private FormRepository formRepository;

    @Mock
    private PlanningService planningService;

    @InjectMocks
    private FormVersionService formVersionService;

    private Form form;
    private FormVersion formVersion;

    @BeforeEach
    void setUp() {
        form = new Form();
        form.setId("form-1");
        form.setFormNumber("F-001");
        form.setDeleted(false);

        formVersion = new FormVersion();
        formVersion.setId("v-1");
        formVersion.setFormId("form-1");
        formVersion.setState(FormVersion.FormVersionState.WAITING_FOR_MANUFACTURING);
        formVersion.setDeleted(false);
    }

    @Test
    @DisplayName("Should create form version successfully")
    void createVersion_Success() {
        // Given
        CreateFormVersionRequest request = new CreateFormVersionRequest("form-1", null, null, null);
        when(formRepository.findById("form-1")).thenReturn(Optional.of(form));
        when(formVersionRepository.countByFormId("form-1")).thenReturn(0L);
        when(formVersionRepository.save(any(FormVersion.class))).thenAnswer(invocation -> invocation.getArgument(0));

        // When
        FormVersion result = formVersionService.createVersion(request);

        // Then
        assertThat(result).isNotNull();
        assertThat(result.getVersionNumber()).isEqualTo(1);
        assertThat(result.getFormNumber()).isEqualTo("F-001");
        verify(formVersionRepository).save(any(FormVersion.class));
    }

    @Test
    @DisplayName("Should throw exception when form not found for version creation")
    void createVersion_FormNotFound() {
        // Given
        CreateFormVersionRequest request = new CreateFormVersionRequest("unknown", null, null, null);
        when(formRepository.findById("unknown")).thenReturn(Optional.empty());

        // When / Then
        assertThatThrownBy(() -> formVersionService.createVersion(request))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("Form not found");
    }

    @Test
    @DisplayName("Should transition to production")
    void transitionToProduction_Success() {
        // Given
        when(formVersionRepository.findById("v-1")).thenReturn(Optional.of(formVersion));

        // When
        formVersionService.transitionToProduction("v-1");

        // Then
        assertThat(formVersion.getState()).isEqualTo(FormVersion.FormVersionState.IN_PROGRESS);
        verify(formVersionRepository).save(formVersion);
    }

    @Test
    @DisplayName("Should delete version successfully")
    void deleteVersion_Success() {
        // Given
        when(formVersionRepository.findById("v-1")).thenReturn(Optional.of(formVersion));

        // When
        formVersionService.deleteVersion("v-1");

        // Then
        assertThat(formVersion.getDeleted()).isTrue();
        verify(formVersionRepository).save(formVersion);
    }

    @Test
    @DisplayName("Should bulk create versions")
    void bulkCreateVersions_Success() {
        // Given
        BulkCreateFormVersionRequest request = new BulkCreateFormVersionRequest(
                List.of("form-1"),
                LocalDateTime.now(),
                "m-1", "Machine 1", "Floor 1",
                10,
                FormVersion.FormVersionState.WAITING_FOR_MANUFACTURING
        );
        when(formRepository.findById("form-1")).thenReturn(Optional.of(form));
        when(formVersionRepository.findByFormId("form-1")).thenReturn(Collections.emptyList());
        when(formVersionRepository.save(any(FormVersion.class))).thenAnswer(invocation -> {
            FormVersion v = invocation.getArgument(0);
            v.setId("v-bulk");
            return v;
        });

        // When
        BulkFormVersionResult result = formVersionService.bulkCreateVersions(request);

        // Then
        assertThat(result.created()).hasSize(1);
        assertThat(result.errors()).isEmpty();
        verify(planningService).applyAutomaticShiftLogic("m-1");
    }

    @Test
    @DisplayName("Should handle errors during bulk creation")
    void bulkCreateVersions_WithErrors() {
        // Given
        BulkCreateFormVersionRequest request = new BulkCreateFormVersionRequest(
                List.of("unknown"),
                LocalDateTime.now(),
                "m-1", "Machine 1", "Floor 1",
                10,
                FormVersion.FormVersionState.WAITING_FOR_MANUFACTURING
        );
        when(formRepository.findById("unknown")).thenReturn(Optional.empty());

        // When
        BulkFormVersionResult result = formVersionService.bulkCreateVersions(request);

        // Then
        assertThat(result.created()).isEmpty();
        assertThat(result.errors()).hasSize(1);
        assertThat(result.errors().get(0).reason()).contains("introuvable");
    }
}
