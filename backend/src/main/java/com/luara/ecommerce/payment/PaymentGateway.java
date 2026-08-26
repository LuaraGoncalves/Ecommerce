package com.luara.ecommerce.payment;

import java.math.BigDecimal;

public interface PaymentGateway {
    PaymentResult charge(BigDecimal amount, String cardNumber, String cardHolder);
}
