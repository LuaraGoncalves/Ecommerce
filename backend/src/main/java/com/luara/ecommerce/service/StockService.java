package com.luara.ecommerce.service;

import com.luara.ecommerce.entity.Product;
import com.luara.ecommerce.exception.BusinessException;
import com.luara.ecommerce.repository.ProductRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

@Service
public class StockService {

    private final ProductRepository productRepository;

    public StockService(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    @Transactional(propagation = Propagation.MANDATORY)
    public Product decreaseStock(Long productId, Integer quantity) {
        Product product = productRepository.findByIdForUpdate(productId)
                .orElseThrow(() -> new BusinessException("Produto foi removido."));

        if (!product.getActive()) {
            throw new BusinessException("Produto não está ativo.");
        }
        if (product.getStockQuantity() < quantity) {
            throw new BusinessException("Estoque insuficiente para " + product.getName() + ".");
        }

        product.setStockQuantity(product.getStockQuantity() - quantity);
        return product;
    }

    @Transactional(propagation = Propagation.MANDATORY)
    public void increaseStock(Long productId, Integer quantity) {
        productRepository.findByIdForUpdate(productId)
                .ifPresent(product -> product.setStockQuantity(product.getStockQuantity() + quantity));
    }
}
