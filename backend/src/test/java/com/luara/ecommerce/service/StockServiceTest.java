package com.luara.ecommerce.service;

import com.luara.ecommerce.entity.Product;
import com.luara.ecommerce.exception.BusinessException;
import com.luara.ecommerce.repository.ProductRepository;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class StockServiceTest {

    @Test
    void baixaEstoqueQuandoExisteQuantidade() {
        ProductRepository productRepository = mock(ProductRepository.class);
        Product product = new Product("Vela", "Baunilha", BigDecimal.TEN, "image", 5, true, null);
        when(productRepository.findByIdForUpdate(1L)).thenReturn(Optional.of(product));

        Product updated = new StockService(productRepository).decreaseStock(1L, 2);

        assertThat(updated.getStockQuantity()).isEqualTo(3);
    }

    @Test
    void bloqueiaVendaSemEstoqueSuficiente() {
        ProductRepository productRepository = mock(ProductRepository.class);
        Product product = new Product("Vela", "Baunilha", BigDecimal.TEN, "image", 1, true, null);
        when(productRepository.findByIdForUpdate(1L)).thenReturn(Optional.of(product));

        assertThatThrownBy(() -> new StockService(productRepository).decreaseStock(1L, 2))
                .isInstanceOf(BusinessException.class)
                .hasMessageContaining("Estoque insuficiente");
    }
}
