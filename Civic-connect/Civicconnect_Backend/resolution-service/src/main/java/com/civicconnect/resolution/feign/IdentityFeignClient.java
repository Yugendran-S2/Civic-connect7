package com.civicconnect.resolution.feign;

import com.civicconnect.resolution.feign.dto.AuditLogRequest;
import com.civicconnect.resolution.feign.dto.UserValidationResponse;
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

    @GetMapping("/internal/users/by-role")
    List<Long> findUserIdsByRole(@RequestParam("role") String role);

    @PostMapping("/internal/audit-logs")
    void writeAuditLog(@RequestBody AuditLogRequest request);
}
