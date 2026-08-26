package com.luara.ecommerce.dto.request;

import jakarta.validation.constraints.NotBlank;

public record CheckoutRequestDTO(
        @NotBlank String cardNumber,
        @NotBlank String cardHolder
) {
}
