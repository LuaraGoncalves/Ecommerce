package com.luara.ecommerce.service;

import com.luara.ecommerce.dto.request.ProductRequestDTO;
import com.luara.ecommerce.dto.response.ProductPageDTO;
import com.luara.ecommerce.dto.response.ProductResponseDTO;
import com.luara.ecommerce.entity.Category;
import com.luara.ecommerce.entity.Product;
import com.luara.ecommerce.exception.ResourceNotFoundException;
import com.luara.ecommerce.mapper.ProductMapper;
import com.luara.ecommerce.repository.CategoryRepository;
import com.luara.ecommerce.repository.ProductRepository;
import jakarta.persistence.criteria.Predicate;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Service
@Transactional(readOnly = true)
public class ProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final ProductMapper productMapper;

    public ProductService(ProductRepository productRepository, CategoryRepository categoryRepository, ProductMapper productMapper) {
        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
        this.productMapper = productMapper;
    }

    @Cacheable(value = "products", key = "{#search, #categoryId, #minPrice, #maxPrice, #onlyActive, #pageable.pageNumber, #pageable.pageSize, #pageable.sort}")
    public ProductPageDTO findAll(String search, Long categoryId, BigDecimal minPrice, BigDecimal maxPrice, Boolean onlyActive, Pageable pageable) {
        Page<ProductResponseDTO> page = productRepository.findAll(filters(search, categoryId, minPrice, maxPrice, onlyActive), pageable)
                .map(productMapper::toDto);
        return new ProductPageDTO(
                new ArrayList<>(page.getContent()),
                page.getNumber(),
                page.getSize(),
                page.getTotalElements(),
                page.getTotalPages()
        );
    }

    public ProductResponseDTO findById(Long id) {
        return productMapper.toDto(findProduct(id));
    }

    @Transactional
    @CacheEvict(value = "products", allEntries = true)
    public ProductResponseDTO save(ProductRequestDTO request) {
        Product product = productMapper.toEntity(request, findCategory(request.categoryId()));
        return productMapper.toDto(productRepository.save(product));
    }

    @Transactional
    @CacheEvict(value = "products", allEntries = true)
    public ProductResponseDTO update(Long id, ProductRequestDTO request) {
        Product product = findProduct(id);
        product.setName(request.name());
        product.setDescription(request.description());
        product.setPrice(request.price());
        product.setImageUrl(request.imageUrl());
        product.setStockQuantity(request.stockQuantity());
        product.setActive(request.active() == null || request.active());
        product.setCategory(findCategory(request.categoryId()));
        return productMapper.toDto(product);
    }

    @Transactional
    @CacheEvict(value = "products", allEntries = true)
    public void delete(Long id) {
        Product product = findProduct(id);
        product.setActive(false);
    }

    private Product findProduct(Long id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Produto não encontrado."));
    }

    private Category findCategory(Long categoryId) {
        if (categoryId == null) {
            return null;
        }
        return categoryRepository.findById(categoryId)
                .orElseThrow(() -> new ResourceNotFoundException("Categoria não encontrada."));
    }

    private Specification<Product> filters(String search, Long categoryId, BigDecimal minPrice, BigDecimal maxPrice, Boolean onlyActive) {
        return (root, query, builder) -> {
            List<Predicate> predicates = new ArrayList<>();
            if (search != null && !search.isBlank()) {
                String like = "%" + search.toLowerCase() + "%";
                predicates.add(builder.or(
                        builder.like(builder.lower(root.get("name")), like),
                        builder.like(builder.lower(root.get("description")), like)
                ));
            }
            if (categoryId != null) {
                predicates.add(builder.equal(root.get("category").get("id"), categoryId));
            }
            if (minPrice != null) {
                predicates.add(builder.greaterThanOrEqualTo(root.get("price"), minPrice));
            }
            if (maxPrice != null) {
                predicates.add(builder.lessThanOrEqualTo(root.get("price"), maxPrice));
            }
            if (onlyActive == null || onlyActive) {
                predicates.add(builder.isTrue(root.get("active")));
            }
            return builder.and(predicates.toArray(Predicate[]::new));
        };
    }
}
