package com.luara.ecommerce.repository;

import com.luara.ecommerce.entity.Cart;
import com.luara.ecommerce.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface CartRepository extends JpaRepository<Cart, Long> {
    Optional<Cart> findByUser(User user);
}
