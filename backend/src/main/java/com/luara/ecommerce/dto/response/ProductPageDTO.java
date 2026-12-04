package com.luara.ecommerce.dto.response;

import java.util.List;

/**
 * Página de produtos em formato simples, fácil de serializar no cache (Redis)
 * e compatível com o JSON que o frontend já consome (content, number, totalPages...).
 */
public record ProductPageDTO(
        List<ProductResponseDTO> content,
        int number,
        int size,
        long totalElements,
        int totalPages
) {
}
