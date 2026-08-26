package com.luara.ecommerce.event;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.AmqpException;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

@Component
public class DomainEventPublisher {

    private static final Logger log = LoggerFactory.getLogger(DomainEventPublisher.class);

    private final RabbitTemplate rabbitTemplate;
    private final String exchange;
    private final String orderCreatedRoutingKey;

    public DomainEventPublisher(
            RabbitTemplate rabbitTemplate,
            @Value("${sellnow.events.exchange}") String exchange,
            @Value("${sellnow.events.order-created-routing-key}") String orderCreatedRoutingKey
    ) {
        this.rabbitTemplate = rabbitTemplate;
        this.exchange = exchange;
        this.orderCreatedRoutingKey = orderCreatedRoutingKey;
    }

    public void publishOrderCreatedAfterCommit(OrderCreatedEvent event) {
        if (!TransactionSynchronizationManager.isSynchronizationActive()) {
            sendOrderCreated(event);
            return;
        }

        TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
            @Override
            public void afterCommit() {
                sendOrderCreated(event);
            }
        });
    }

    private void sendOrderCreated(OrderCreatedEvent event) {
        try {
            rabbitTemplate.convertAndSend(exchange, orderCreatedRoutingKey, event);
        } catch (AmqpException | IllegalArgumentException ex) {
            log.warn("Pedido criado, mas o RabbitMQ não está disponível: {}", ex.getMessage());
        }
    }
}
