package com.luara.ecommerce.service;

import com.luara.ecommerce.dto.request.ProductRequestDTO;
import com.luara.ecommerce.dto.response.ProductResponseDTO;
import com.luara.ecommerce.entity.Category;
import com.luara.ecommerce.entity.Product;
import com.luara.ecommerce.mapper.CategoryMapper;
import com.luara.ecommerce.mapper.ProductMapper;
import com.luara.ecommerce.repository.CategoryRepository;
import com.luara.ecommerce.repository.ProductRepository;
import org.junit.jupiter.api.Test;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.jpa.domain.Specification;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class ProductServiceTest {

    @Test
    void createsProductWithStockAndCategory() {
        ProductRepository productRepository = mock(ProductRepository.class);
        CategoryRepository categoryRepository = mock(CategoryRepository.class);
        ProductService service = new ProductService(productRepository, categoryRepository, new ProductMapper(new CategoryMapper()));
        Category category = new Category("Velas", "Feitas à mão");
        Product saved = new Product("Vela de Soja", "Aroma aconchegante", BigDecimal.TEN, "image", 5, true, category);

        when(categoryRepository.findById(1L)).thenReturn(Optional.of(category));
        when(productRepository.save(any(Product.class))).thenReturn(saved);

        ProductResponseDTO response = service.save(new ProductRequestDTO("Vela de Soja", "Aroma aconchegante", BigDecimal.TEN, "image", 5, true, 1L));

        assertThat(response.name()).isEqualTo("Vela de Soja");
        assertThat(response.stockQuantity()).isEqualTo(5);
        assertThat(response.category().name()).isEqualTo("Velas");
    }

    @Test
    void returnsPagedProducts() {
        ProductRepository productRepository = mock(ProductRepository.class);
        CategoryRepository categoryRepository = mock(CategoryRepository.class);
        ProductService service = new ProductService(productRepository, categoryRepository, new ProductMapper(new CategoryMapper()));
        Product product = new Product("Sérum", "Brilho", BigDecimal.valueOf(22), "image", 10, true, null);

        when(productRepository.findAll(any(Specification.class), any(PageRequest.class))).thenReturn(new PageImpl<>(List.of(product)));

        assertThat(service.findAll("ser", null, null, null, true, PageRequest.of(0, 8)).getContent())
                .hasSize(1)
                .first()
                .extracting(ProductResponseDTO::name)
                .isEqualTo("Sérum");
    }
}
