package com.pfe.production.domain.form.dto;

import com.pfe.production.domain.form.model.Form;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import java.util.List;

public record CreateFormRequest(

                @NotNull(message = "Thumbnail is required") @Valid Form.FileMeta thumbnail,

                @NotNull(message = "Repetition is required") @Min(value = 1, message = "Repetition must be greater than 0") Integer repetition,

                @NotNull(message = "Size is required") @Valid Form.Size size,

                @NotNull(message = "Capacity time is required") @Valid Form.CapacityTime capacityTime,

                @NotEmpty(message = "At least one step is required") @Valid List<Form.Step> steps,

                List<String> orderItemIds,

                @NotEmpty(message = "At least one configuration property is required") @Valid List<Form.ConfigurationProperty> configurationProperties,

                Boolean reprint) {
}


