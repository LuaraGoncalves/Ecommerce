package com.luara.ecommerce.controller;

import com.luara.ecommerce.dto.request.CheckoutRequestDTO;
import com.luara.ecommerce.dto.request.OrderStatusRequestDTO;
import com.luara.ecommerce.dto.response.OrderResponseDTO;
import com.luara.ecommerce.service.OrderService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/orders")
@CrossOrigin(origins = "*")
public class OrderController {

    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    @PostMapping("/checkout")
    public ResponseEntity<OrderResponseDTO> checkout(Authentication authentication, @Valid @RequestBody CheckoutRequestDTO request) {
        return ResponseEntity.ok(orderService.checkout(authentication.getName(), request));
    }

    @GetMapping
    public ResponseEntity<List<OrderResponseDTO>> allOrders() {
        return ResponseEntity.ok(orderService.allOrders());
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<OrderResponseDTO> updateStatus(@PathVariable Long id, @Valid @RequestBody OrderStatusRequestDTO request) {
        return ResponseEntity.ok(orderService.updateStatus(id, request.status()));
    }

    @GetMapping("/me")
    public ResponseEntity<List<OrderResponseDTO>> myOrders(Authentication authentication) {
        return ResponseEntity.ok(orderService.myOrders(authentication.getName()));
    }
}
