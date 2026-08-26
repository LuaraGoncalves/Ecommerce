package com.luara.ecommerce.mapper;

import com.luara.ecommerce.dto.request.ProductRequestDTO;
import com.luara.ecommerce.dto.response.ProductResponseDTO;
import com.luara.ecommerce.entity.Category;
import com.luara.ecommerce.entity.Product;
import org.springframework.stereotype.Component;

@Component
public class ProductMapper {

    private final CategoryMapper categoryMapper;

    public ProductMapper(CategoryMapper categoryMapper) {
        this.categoryMapper = categoryMapper;
    }

    public Product toEntity(ProductRequestDTO request, Category category) {
        return new Product(
                request.name(),
                request.description(),
                request.price(),
                request.imageUrl(),
                request.stockQuantity(),
                request.active() == null || request.active(),
                category
        );
    }

    public ProductResponseDTO toDto(Product product) {
        return new ProductResponseDTO(
                product.getId(),
                product.getName(),
                product.getDescription(),
                product.getPrice(),
                product.getImageUrl(),
                product.getStockQuantity(),
                product.getActive(),
                categoryMapper.toDto(product.getCategory())
        );
    }
}
