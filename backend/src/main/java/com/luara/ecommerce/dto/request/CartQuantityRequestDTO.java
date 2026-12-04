package com.luara.ecommerce.dto.request;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public record CartQuantityRequestDTO(
        @NotNull @Min(1) Integer quantity
) {
}
