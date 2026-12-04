package com.luara.ecommerce.mapper;

import com.luara.ecommerce.dto.response.OrderItemResponseDTO;
import com.luara.ecommerce.dto.response.OrderResponseDTO;
import com.luara.ecommerce.entity.Order;
import com.luara.ecommerce.entity.OrderItem;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.List;

@Component
public class OrderMapper {

    public OrderResponseDTO toDto(Order order) {
        List<OrderItemResponseDTO> items = order.getItems().stream()
                .map(this::toItemDto)
                .toList();
        return new OrderResponseDTO(
                order.getId(),
                order.getUser().getUsername(),
                order.getStatus().name(),
                order.getPaymentStatus().name(),
                order.getTotal(),
                order.getCreatedAt(),
                items
        );
    }

    private OrderItemResponseDTO toItemDto(OrderItem item) {
        BigDecimal subtotal = item.getUnitPrice().multiply(BigDecimal.valueOf(item.getQuantity()));
        return new OrderItemResponseDTO(item.getProduct().getId(), item.getProductName(), item.getQuantity(), item.getUnitPrice(), subtotal);
    }
}
