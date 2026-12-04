package com.luara.ecommerce.service;

import com.luara.ecommerce.dto.request.CheckoutRequestDTO;
import com.luara.ecommerce.entity.Cart;
import com.luara.ecommerce.entity.CartItem;
import com.luara.ecommerce.entity.Order;
import com.luara.ecommerce.entity.OrderItem;
import com.luara.ecommerce.entity.Product;
import com.luara.ecommerce.entity.User;
import com.luara.ecommerce.event.DomainEventPublisher;
import com.luara.ecommerce.exception.BusinessException;
import com.luara.ecommerce.mapper.OrderMapper;
import com.luara.ecommerce.payment.PaymentGateway;
import com.luara.ecommerce.payment.PaymentResult;
import com.luara.ecommerce.repository.OrderRepository;
import com.luara.ecommerce.repository.ProductRepository;
import com.luara.ecommerce.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;

import java.math.BigDecimal;
import java.util.HashSet;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class OrderServiceTest {

    @Test
    void checkoutAprovaPagamentoEBaixaEstoque() {
        CartService cartService = mock(CartService.class);
        ProductRepository productRepository = mock(ProductRepository.class);
        StockService stockService = new StockService(productRepository);
        OrderRepository orderRepository = mock(OrderRepository.class);
        UserRepository userRepository = mock(UserRepository.class);
        PaymentGateway paymentGateway = mock(PaymentGateway.class);
        DomainEventPublisher eventPublisher = mock(DomainEventPublisher.class);
        OrderService service = new OrderService(cartService, stockService, orderRepository, userRepository, paymentGateway, eventPublisher, new OrderMapper());

        User user = new User("luara", "luara@example.com", "segredo", new HashSet<>());
        Product product = new Product("Vela", "Âmbar", BigDecimal.valueOf(20), "image", 4, true, null);
        Cart cart = new Cart(user);
        cart.getItems().add(new CartItem(cart, product, 2, BigDecimal.valueOf(20)));

        when(cartService.getOrCreateCart("luara")).thenReturn(cart);
        when(productRepository.findByIdForUpdate(any())).thenReturn(Optional.of(product));
        when(paymentGateway.charge(any(), any(), any())).thenReturn(new PaymentResult(true, "SIM-1", "ok"));
        when(orderRepository.save(any())).thenAnswer(invocation -> invocation.getArgument(0));

        var response = service.checkout("luara", new CheckoutRequestDTO("4242424242424242", "Luara"));

        assertThat(response.status()).isEqualTo("PAID");
        assertThat(response.total()).isEqualByComparingTo("40");
        assertThat(product.getStockQuantity()).isEqualTo(2);
    }

    @Test
    void cancelarPedidoDevolveItensAoEstoque() {
        ProductRepository productRepository = mock(ProductRepository.class);
        OrderRepository orderRepository = mock(OrderRepository.class);
        OrderService service = new OrderService(mock(CartService.class), new StockService(productRepository), orderRepository,
                mock(UserRepository.class), mock(PaymentGateway.class), mock(DomainEventPublisher.class), new OrderMapper());

        User user = new User("luara", "luara@example.com", "segredo", new HashSet<>());
        Product product = new Product("Vela", "Âmbar", BigDecimal.valueOf(20), "image", 4, true, null);
        ReflectionTestUtils.setField(product, "id", 10L);
        Order order = new Order(user, BigDecimal.valueOf(60));
        order.setStatus(Order.Status.PAID);
        order.getItems().add(new OrderItem(order, product, 3, BigDecimal.valueOf(20)));

        when(orderRepository.findById(1L)).thenReturn(Optional.of(order));
        when(productRepository.findByIdForUpdate(10L)).thenReturn(Optional.of(product));

        var response = service.updateStatus(1L, "cancelled");

        assertThat(response.status()).isEqualTo("CANCELLED");
        assertThat(product.getStockQuantity()).isEqualTo(7);
        assertThatThrownBy(() -> service.updateStatus(1L, "SHIPPED")).isInstanceOf(BusinessException.class);
    }

    @Test
    void statusInvalidoERecusado() {
        OrderRepository orderRepository = mock(OrderRepository.class);
        OrderService service = new OrderService(mock(CartService.class), mock(StockService.class), orderRepository,
                mock(UserRepository.class), mock(PaymentGateway.class), mock(DomainEventPublisher.class), new OrderMapper());
        Order order = new Order(new User("luara", "l@example.com", "x", new HashSet<>()), BigDecimal.TEN);
        when(orderRepository.findById(1L)).thenReturn(Optional.of(order));

        assertThatThrownBy(() -> service.updateStatus(1L, "VOANDO")).isInstanceOf(BusinessException.class);
    }
}
