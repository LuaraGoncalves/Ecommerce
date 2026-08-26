package com.luara.ecommerce.payment;

public record PaymentResult(
        boolean approved,
        String transactionId,
        String message
) {
}
