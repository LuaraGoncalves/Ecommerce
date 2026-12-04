package com.luara.ecommerce.dto.response;

import java.util.List;

public record AuthResponseDTO(
        String token,
        String username,
        List<String> roles
) {
}
