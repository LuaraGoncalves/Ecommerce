package com.luara.ecommerce.service;

import com.luara.ecommerce.dto.request.CheckoutRequestDTO;
import com.luara.ecommerce.dto.response.OrderResponseDTO;
import com.luara.ecommerce.entity.Cart;
import com.luara.ecommerce.entity.CartItem;
import com.luara.ecommerce.entity.Order;
import com.luara.ecommerce.entity.OrderItem;
import com.luara.ecommerce.entity.Product;
import com.luara.ecommerce.event.DomainEventPublisher;
import com.luara.ecommerce.event.OrderCreatedEvent;
import com.luara.ecommerce.exception.BusinessException;
import com.luara.ecommerce.exception.ResourceNotFoundException;
import com.luara.ecommerce.mapper.OrderMapper;
import com.luara.ecommerce.payment.PaymentGateway;
import com.luara.ecommerce.payment.PaymentResult;
import com.luara.ecommerce.repository.OrderRepository;
import com.luara.ecommerce.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
public class OrderService {

    private final CartService cartService;
    private final StockService stockService;
    private final OrderRepository orderRepository;
    private final UserRepository userRepository;
    private final PaymentGateway paymentGateway;
    private final DomainEventPublisher domainEventPublisher;
    private final OrderMapper orderMapper;

    public OrderService(
            CartService cartService,
            StockService stockService,
            OrderRepository orderRepository,
            UserRepository userRepository,
            PaymentGateway paymentGateway,
            DomainEventPublisher domainEventPublisher,
            OrderMapper orderMapper
    ) {
        this.cartService = cartService;
        this.stockService = stockService;
        this.orderRepository = orderRepository;
        this.userRepository = userRepository;
        this.paymentGateway = paymentGateway;
        this.domainEventPublisher = domainEventPublisher;
        this.orderMapper = orderMapper;
    }

    @Transactional
    public OrderResponseDTO checkout(String username, CheckoutRequestDTO request) {
        Cart cart = cartService.getOrCreateCart(username);
        if (cart.getItems().isEmpty()) {
            throw new BusinessException("Carrinho está vazio.");
        }

        BigDecimal total = cart.getItems().stream()
                .map(item -> item.getUnitPrice().multiply(BigDecimal.valueOf(item.getQuantity())))
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        Order order = new Order(cart.getUser(), total);
        for (CartItem cartItem : cart.getItems()) {
            Product product = stockService.decreaseStock(cartItem.getProduct().getId(), cartItem.getQuantity());
            order.getItems().add(new OrderItem(order, product, cartItem.getQuantity(), cartItem.getUnitPrice()));
        }

        PaymentResult payment = paymentGateway.charge(total, request.cardNumber(), request.cardHolder());
        if (!payment.approved()) {
            throw new BusinessException(payment.message());
        }

        order.setPaymentStatus(Order.PaymentStatus.APPROVED);
        order.setStatus(Order.Status.PAID);
        Order savedOrder = orderRepository.save(order);
        cartService.clearCart(cart);

        domainEventPublisher.publishOrderCreatedAfterCommit(new OrderCreatedEvent(
                savedOrder.getId(),
                savedOrder.getUser().getId(),
                savedOrder.getTotal(),
                savedOrder.getCreatedAt()
        ));

        return orderMapper.toDto(savedOrder);
    }

    @Transactional(readOnly = true)
    public List<OrderResponseDTO> myOrders(String username) {
        return orderRepository.findByUserOrderByCreatedAtDesc(
                        userRepository.findByUsername(username).orElseThrow(() -> new BusinessException("Usuário não encontrado."))
                ).stream()
                .map(orderMapper::toDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<OrderResponseDTO> allOrders() {
        return orderRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(orderMapper::toDto)
                .toList();
    }

    @Transactional
    public OrderResponseDTO updateStatus(Long orderId, String newStatus) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Pedido não encontrado."));

        Order.Status status;
        try {
            status = Order.Status.valueOf(newStatus.trim().toUpperCase());
        } catch (IllegalArgumentException ex) {
            throw new BusinessException("Status inválido: " + newStatus + ".");
        }

        if (order.getStatus() == Order.Status.CANCELLED) {
            throw new BusinessException("Pedido cancelado não pode mudar de status.");
        }
        if (status == Order.Status.CANCELLED) {
            order.getItems().forEach(item -> stockService.increaseStock(item.getProduct().getId(), item.getQuantity()));
        }
        order.setStatus(status);
        return orderMapper.toDto(order);
    }
}
