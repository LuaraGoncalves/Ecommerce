package com.luara.ecommerce.service;

import com.luara.ecommerce.entity.Cart;
import com.luara.ecommerce.entity.CartItem;
import com.luara.ecommerce.entity.Product;
import com.luara.ecommerce.entity.User;
import com.luara.ecommerce.exception.BusinessException;
import com.luara.ecommerce.repository.CartRepository;
import com.luara.ecommerce.repository.ProductRepository;
import com.luara.ecommerce.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;

import java.math.BigDecimal;
import java.util.HashSet;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class CartServiceTest {

    private CartService service;
    private CartItem item;

    @BeforeEach
    void setUp() {
        CartRepository cartRepository = mock(CartRepository.class);
        UserRepository userRepository = mock(UserRepository.class);
        service = new CartService(cartRepository, mock(ProductRepository.class), userRepository);

        User user = new User("luara", "luara@example.com", "segredo", new HashSet<>());
        Product product = new Product("Vela", "Âmbar", BigDecimal.valueOf(20), "image", 5, true, null);
        Cart cart = new Cart(user);
        item = new CartItem(cart, product, 1, BigDecimal.valueOf(20));
        ReflectionTestUtils.setField(item, "id", 7L);
        cart.getItems().add(item);

        when(userRepository.findByUsername("luara")).thenReturn(Optional.of(user));
        when(cartRepository.findByUser(user)).thenReturn(Optional.of(cart));
    }

    @Test
    void atualizaQuantidadeERecalculaTotal() {
        var response = service.updateItemQuantity("luara", 7L, 3);

        assertThat(item.getQuantity()).isEqualTo(3);
        assertThat(response.total()).isEqualByComparingTo("60");
    }

    @Test
    void recusaQuantidadeAcimaDoEstoque() {
        assertThatThrownBy(() -> service.updateItemQuantity("luara", 7L, 6))
                .isInstanceOf(BusinessException.class)
                .hasMessageContaining("Estoque insuficiente");
        assertThat(item.getQuantity()).isEqualTo(1);
    }
}
