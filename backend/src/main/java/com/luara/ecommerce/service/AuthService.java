package com.luara.ecommerce.service;

import com.luara.ecommerce.dto.request.LoginRequestDTO;
import com.luara.ecommerce.dto.request.RegisterRequestDTO;
import com.luara.ecommerce.dto.response.AuthResponseDTO;
import com.luara.ecommerce.entity.Role;
import com.luara.ecommerce.entity.User;
import com.luara.ecommerce.exception.BusinessException;
import com.luara.ecommerce.exception.ResourceNotFoundException;
import com.luara.ecommerce.repository.RoleRepository;
import com.luara.ecommerce.repository.UserRepository;
import com.luara.ecommerce.security.JwtService;
import com.luara.ecommerce.security.UserDetailsImpl;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;

    public AuthService(UserRepository userRepository, RoleRepository roleRepository, PasswordEncoder passwordEncoder, JwtService jwtService, AuthenticationManager authenticationManager) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.authenticationManager = authenticationManager;
    }

    public AuthResponseDTO register(RegisterRequestDTO request) {
        if (userRepository.existsByUsername(request.getUsername())) {
            throw new BusinessException("Usuário já está em uso.");
        }
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new BusinessException("Email já está em uso.");
        }

        Set<Role> roles = new HashSet<>();
        Role userRole = roleRepository.findByName(Role.ERole.ROLE_USER)
                .orElseThrow(() -> new ResourceNotFoundException("Perfil de usuário não encontrado."));
        roles.add(userRole);

        User user = new User(request.getUsername(), 
                             request.getEmail(), 
                             passwordEncoder.encode(request.getPassword()), 
                             roles);

        userRepository.save(user);

        return toResponse(user);
    }

    public AuthResponseDTO login(LoginRequestDTO request) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getUsername(), request.getPassword())
        );

        User user = userRepository.findByUsername(request.getUsername())
                .orElseThrow(() -> new ResourceNotFoundException("Usuário não encontrado."));
        return toResponse(user);
    }

    private AuthResponseDTO toResponse(User user) {
        String jwtToken = jwtService.generateToken(UserDetailsImpl.build(user));
        List<String> roles = user.getRoles().stream()
                .map(role -> role.getName().name())
                .sorted()
                .toList();
        return new AuthResponseDTO(jwtToken, user.getUsername(), roles);
    }
}
