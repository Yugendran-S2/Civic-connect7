package com.civicconnect.citizen.feign;

import com.civicconnect.citizen.feign.dto.AuditLogRequest;
import com.civicconnect.citizen.feign.dto.UserValidationResponse;
import com.civicconnect.citizen.feign.dto.UserRegistrationRequest;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@FeignClient(
    name = "identity-service",
    fallback = IdentityFeignClientFallback.class
)
public interface IdentityFeignClient {

    @GetMapping("/internal/users/{userId}")
    UserValidationResponse validateUser(@PathVariable("userId") Long userId);

    @GetMapping("/internal/users/by-email")
    UserValidationResponse validateByEmail(@RequestParam("email") String email);

    @PostMapping("/internal/users/register")
    UserValidationResponse registerUser(@RequestBody UserRegistrationRequest request);

    @PostMapping("/internal/users/{userId}/activate")
    void activateUser(@PathVariable("userId") Long userId);

    @PostMapping("/internal/users/{userId}/suspend")
    void suspendUser(@PathVariable("userId") Long userId);

    @PostMapping("/internal/audit-logs")
    void writeAuditLog(@RequestBody AuditLogRequest request);

    @GetMapping("/internal/users/by-role")
    List<Long> getUserIdsByRole(@RequestParam("role") String role);
}
