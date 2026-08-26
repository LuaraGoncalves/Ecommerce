package com.luara.ecommerce.event;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record OrderCreatedEvent(
        Long orderId,
        Long userId,
        BigDecimal total,
        LocalDateTime createdAt
) {
}
