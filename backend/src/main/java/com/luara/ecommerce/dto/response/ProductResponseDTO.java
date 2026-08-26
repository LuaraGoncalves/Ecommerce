package com.luara.ecommerce.dto.response;

import java.math.BigDecimal;

public record ProductResponseDTO(
        Long id,
        String name,
        String description,
        BigDecimal price,
        String imageUrl,
        Integer stockQuantity,
        Boolean active,
        CategoryResponseDTO category
) {
}
