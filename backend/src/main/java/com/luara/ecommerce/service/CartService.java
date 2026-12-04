package com.luara.ecommerce.service;

import com.luara.ecommerce.dto.request.CartItemRequestDTO;
import com.luara.ecommerce.dto.response.CartItemResponseDTO;
import com.luara.ecommerce.dto.response.CartResponseDTO;
import com.luara.ecommerce.entity.Cart;
import com.luara.ecommerce.entity.CartItem;
import com.luara.ecommerce.entity.Product;
import com.luara.ecommerce.entity.User;
import com.luara.ecommerce.exception.BusinessException;
import com.luara.ecommerce.exception.ResourceNotFoundException;
import com.luara.ecommerce.repository.CartRepository;
import com.luara.ecommerce.repository.ProductRepository;
import com.luara.ecommerce.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
@Transactional(readOnly = true)
public class CartService {

    private final CartRepository cartRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;

    public CartService(CartRepository cartRepository, ProductRepository productRepository, UserRepository userRepository) {
        this.cartRepository = cartRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public CartResponseDTO getCart(String username) {
        return toDto(getOrCreateCart(username));
    }

    @Transactional
    public CartResponseDTO addItem(String username, CartItemRequestDTO request) {
        Cart cart = getOrCreateCart(username);
        Product product = productRepository.findById(request.productId())
                .orElseThrow(() -> new ResourceNotFoundException("Produto não encontrado."));

        if (!product.getActive()) {
            throw new BusinessException("Produto não está ativo.");
        }
        if (product.getStockQuantity() < request.quantity()) {
            throw new BusinessException("Estoque insuficiente.");
        }

        cart.getItems().stream()
                .filter(item -> item.getProduct().getId().equals(product.getId()))
                .findFirst()
                .ifPresentOrElse(
                        item -> {
                            int newQuantity = item.getQuantity() + request.quantity();
                            if (newQuantity > product.getStockQuantity()) {
                                throw new BusinessException("Estoque insuficiente.");
                            }
                            item.setQuantity(newQuantity);
                        },
                        () -> cart.getItems().add(new CartItem(cart, product, request.quantity(), product.getPrice()))
                );
        cart.touch();
        return toDto(cartRepository.save(cart));
    }

    @Transactional
    public CartResponseDTO updateItemQuantity(String username, Long itemId, Integer quantity) {
        Cart cart = getOrCreateCart(username);
        CartItem item = cart.getItems().stream()
                .filter(cartItem -> cartItem.getId().equals(itemId))
                .findFirst()
                .orElseThrow(() -> new ResourceNotFoundException("Item do carrinho não encontrado."));
        if (quantity > item.getProduct().getStockQuantity()) {
            throw new BusinessException("Estoque insuficiente. Disponível: " + item.getProduct().getStockQuantity() + ".");
        }
        item.setQuantity(quantity);
        cart.touch();
        return toDto(cart);
    }

    @Transactional
    public CartResponseDTO removeItem(String username, Long itemId) {
        Cart cart = getOrCreateCart(username);
        boolean removed = cart.getItems().removeIf(item -> item.getId().equals(itemId));
        if (!removed) {
            throw new ResourceNotFoundException("Item do carrinho não encontrado.");
        }
        cart.touch();
        return toDto(cart);
    }

    @Transactional
    public void clearCart(Cart cart) {
        cart.getItems().clear();
        cart.touch();
        cartRepository.save(cart);
    }

    Cart getOrCreateCart(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("Usuário não encontrado."));
        return cartRepository.findByUser(user).orElseGet(() -> cartRepository.save(new Cart(user)));
    }

    private CartResponseDTO toDto(Cart cart) {
        List<CartItemResponseDTO> items = cart.getItems().stream().map(this::toItemDto).toList();
        BigDecimal total = items.stream()
                .map(CartItemResponseDTO::subtotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        return new CartResponseDTO(cart.getId(), items, total);
    }

    private CartItemResponseDTO toItemDto(CartItem item) {
        BigDecimal subtotal = item.getUnitPrice().multiply(BigDecimal.valueOf(item.getQuantity()));
        return new CartItemResponseDTO(
                item.getId(),
                item.getProduct().getId(),
                item.getProduct().getName(),
                item.getProduct().getImageUrl(),
                item.getQuantity(),
                item.getUnitPrice(),
                subtotal
        );
    }
}
