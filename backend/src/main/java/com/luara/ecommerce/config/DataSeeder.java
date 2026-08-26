package com.luara.ecommerce.config;

import com.luara.ecommerce.entity.Role;
import com.luara.ecommerce.entity.User;
import com.luara.ecommerce.repository.RoleRepository;
import com.luara.ecommerce.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Set;

@Configuration
public class DataSeeder {

    @Bean
    CommandLineRunner seedAdmin(
            UserRepository userRepository,
            RoleRepository roleRepository,
            PasswordEncoder passwordEncoder,
            @Value("${sellnow.admin.username}") String username,
            @Value("${sellnow.admin.email}") String email,
            @Value("${sellnow.admin.password}") String password
    ) {
        return args -> {
            Role adminRole = roleRepository.findByName(Role.ERole.ROLE_ADMIN)
                    .orElseGet(() -> roleRepository.save(new Role(Role.ERole.ROLE_ADMIN)));
            roleRepository.findByName(Role.ERole.ROLE_USER)
                    .orElseGet(() -> roleRepository.save(new Role(Role.ERole.ROLE_USER)));

            if (!userRepository.existsByUsername(username)) {
                User admin = new User(username, email, passwordEncoder.encode(password), Set.of(adminRole));
                userRepository.save(admin);
            }
        };
    }
}
