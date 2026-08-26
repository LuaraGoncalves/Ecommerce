package com.luara.ecommerce.payment;

import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.UUID;

@Component
public class SimulatedPaymentGateway implements PaymentGateway {

    @Override
    public PaymentResult charge(BigDecimal amount, String cardNumber, String cardHolder) {
        boolean declinedByTestCard = cardNumber != null && cardNumber.endsWith("0000");
        if (declinedByTestCard || amount.signum() <= 0) {
            return new PaymentResult(false, null, "Pagamento recusado pelo simulador.");
        }
        return new PaymentResult(true, "SIM-" + UUID.randomUUID(), "Pagamento aprovado pelo simulador.");
    }
}
