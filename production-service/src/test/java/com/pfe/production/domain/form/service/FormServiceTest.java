package com.pfe.production.domain.form.service;

import com.pfe.production.domain.form.dto.CreateFormRequest;
import com.pfe.production.domain.form.model.Form;
import com.pfe.production.domain.form.repository.FormRepository;
import com.pfe.production.domain.form.validator.FormValidator;
import com.pfe.production.shared.printcloud.service.PrintCloudApiClient;
import com.pfe.production.shared.sequence.service.SequenceGeneratorService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class FormServiceTest {

    @Mock
    private FormRepository formRepository;

    @Mock
    private SequenceGeneratorService sequenceGeneratorService;

    @Mock
    private FormValidator formValidator;

    @Mock
    private PrintCloudApiClient printCloudApiClient;

    @InjectMocks
    private FormService formService;

    private CreateFormRequest createFormRequest;
    private Form form;

    @BeforeEach
    void setUp() {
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
                thumbnail,
                1,
                size,
                capacityTime,
                List.of(step),
                List.of("item1"),
                List.of(prop),
                false
        );

        form = new Form();
        form.setId("form-1");
        form.setFormNumber("F-001");
        form.setDeleted(false);
    }

    @Test
    @DisplayName("Should create form successfully")
    void createForm_Success() {
        // Given
        when(sequenceGeneratorService.generateFormNumber()).thenReturn("F-001");
        when(formRepository.save(any(Form.class))).thenAnswer(invocation -> {
            Form savedForm = invocation.getArgument(0);
            savedForm.setId("form-1");
            return savedForm;
        });

        // When
        Form result = formService.createForm(createFormRequest);

        // Then
        assertThat(result).isNotNull();
        assertThat(result.getFormNumber()).isEqualTo("F-001");
        assertThat(result.getState()).isEqualTo(Form.FormState.WAITING_FOR_MANUFACTURING);
        verify(formValidator).validateForCreation(any(Form.class));
        verify(formRepository).save(any(Form.class));
    }

    @Test
    @DisplayName("Should return only non-deleted forms")
    void getAllForms_ShouldFilterDeleted() {
        // Given
        Form activeForm = new Form();
        activeForm.setDeleted(false);
        Form deletedForm = new Form();
        deletedForm.setDeleted(true);
        when(formRepository.findAll()).thenReturn(List.of(activeForm, deletedForm));

        // When
        List<Form> result = formService.getAllForms();

        // Then
        assertThat(result).hasSize(1);
        assertThat(result.get(0).getDeleted()).isFalse();
    }

    @Test
    @DisplayName("Should get form by ID when not deleted")
    void getFormById_Success() {
        // Given
        when(formRepository.findById("form-1")).thenReturn(Optional.of(form));

        // When
        Optional<Form> result = formService.getFormById("form-1");

        // Then
        assertThat(result).isPresent();
        assertThat(result.get().getId()).isEqualTo("form-1");
    }

    @Test
    @DisplayName("Should return empty when getting deleted form by ID")
    void getFormById_Deleted() {
        // Given
        form.setDeleted(true);
        when(formRepository.findById("form-1")).thenReturn(Optional.of(form));

        // When
        Optional<Form> result = formService.getFormById("form-1");

        // Then
        assertThat(result).isEmpty();
    }

    @Test
    @DisplayName("Should update form successfully")
    void updateForm_Success() {
        // Given
        Form updateDetails = new Form();
        updateDetails.setRepetition(5);
        when(formRepository.findById("form-1")).thenReturn(Optional.of(form));
        when(formRepository.save(any(Form.class))).thenAnswer(invocation -> invocation.getArgument(0));

        // When
        Form result = formService.updateForm("form-1", updateDetails);

        // Then
        assertThat(result.getRepetition()).isEqualTo(5);
        verify(formValidator).validateForUpdate(any(Form.class));
    }

    @Test
    @DisplayName("Should throw exception when updating non-existent form")
    void updateForm_NotFound() {
        // Given
        when(formRepository.findById("non-existent")).thenReturn(Optional.empty());

        // When/Then
        assertThatThrownBy(() -> formService.updateForm("non-existent", new Form()))
                .isInstanceOf(RuntimeException.class)
                .hasMessageContaining("Form not found");
    }

    @Test
    @DisplayName("Should mark form as deleted")
    void deleteForm_Success() {
        // Given
        when(formRepository.findById("form-1")).thenReturn(Optional.of(form));

        // When
        formService.deleteForm("form-1");

        // Then
        assertThat(form.getDeleted()).isTrue();
        verify(formRepository).save(form);
    }
}
