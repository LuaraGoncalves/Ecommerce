package com.luara.ecommerce.dto.request;

import jakarta.validation.constraints.NotBlank;

public record OrderStatusRequestDTO(
        @NotBlank String status
) {
}
