package com.civicconnect.identity.controller;

import com.civicconnect.identity.dto.response.UserValidationResponse;
import com.civicconnect.identity.entity.User;
import com.civicconnect.identity.enums.Role;
import com.civicconnect.identity.enums.UserStatus;
import com.civicconnect.identity.repository.UserRepository;
import io.swagger.v3.oas.annotations.Hidden;
import lombok.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@Hidden
@RestController
@RequestMapping("/internal/users")
@RequiredArgsConstructor
public class UserValidationController {

    private final UserRepository  userRepository;
    private final PasswordEncoder passwordEncoder;

    @GetMapping("/{userId}")
    public ResponseEntity<UserValidationResponse> validateUser(@PathVariable Long userId) {
        return userRepository.findById(userId)
                .map(user -> ResponseEntity.ok(mapToValidation(user, true)))
                .orElseGet(() -> ResponseEntity.ok(
                        UserValidationResponse.builder()
                                .userId(userId)
                                .exists(false)
                                .build()));
    }

    @GetMapping("/{userId}/exists")
    public ResponseEntity<Boolean> existsById(@PathVariable Long userId) {
        return ResponseEntity.ok(userRepository.existsById(userId));
    }

    @GetMapping("/by-email")
    public ResponseEntity<UserValidationResponse> validateByEmail(@RequestParam String email) {
        return userRepository.findByEmail(email)
                .map(user -> ResponseEntity.ok(mapToValidation(user, true)))
                .orElseGet(() -> ResponseEntity.ok(
                        UserValidationResponse.builder()
                                .exists(false)
                                .build()));
    }

    @GetMapping("/by-role")
    public ResponseEntity<List<Long>> getUserIdsByRole(@RequestParam Role role) {
        List<Long> userIds = userRepository.findByRole(role)
                .stream()
                .map(User::getUserId)
                .collect(Collectors.toList());
        return ResponseEntity.ok(userIds);
    }

    @PostMapping("/register")
    public ResponseEntity<UserValidationResponse> registerCitizenUser(
            @RequestBody UserRegistrationInternalRequest request) {

        if (userRepository.existsByEmail(request.getEmail())) {
            return ResponseEntity.status(HttpStatus.CONFLICT).build();
        }

        User user = User.builder()
                .name(request.getName())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .phone(request.getPhone())
                .role(Role.CITIZEN)
                .status(UserStatus.INACTIVE)
                .build();

        user = userRepository.save(user);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(mapToValidation(user, true));
    }

    @PostMapping("/{userId}/activate")
    public ResponseEntity<Void> activateUser(@PathVariable Long userId) {
        userRepository.findById(userId).ifPresent(user -> {
            user.setStatus(UserStatus.ACTIVE);
            userRepository.save(user);
        });
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{userId}/suspend")
    public ResponseEntity<Void> suspendUser(@PathVariable Long userId) {
        userRepository.findById(userId).ifPresent(user -> {
            user.setStatus(UserStatus.SUSPENDED);
            userRepository.save(user);
        });
        return ResponseEntity.noContent().build();
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    public static class UserRegistrationInternalRequest {
        private String name;
        private String email;
        private String password;
        private String phone;
    }

    private UserValidationResponse mapToValidation(User user, boolean exists) {
        return UserValidationResponse.builder()
                .userId(user.getUserId())
                .name(user.getName())
                .email(user.getEmail())
                .role(user.getRole())
                .status(user.getStatus())
                .exists(exists)
                .build();
    }
}
