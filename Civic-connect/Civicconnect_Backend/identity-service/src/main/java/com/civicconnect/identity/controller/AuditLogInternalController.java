package com.civicconnect.identity.controller;

import com.civicconnect.identity.audit.AuditLogService;
import com.civicconnect.identity.enums.AuditAction;
import io.swagger.v3.oas.annotations.Hidden;
import lombok.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@Hidden
@Slf4j
@RestController
@RequestMapping("/internal/audit-logs")
@RequiredArgsConstructor
public class AuditLogInternalController {

    private final AuditLogService auditLogService;

    @PostMapping
    public ResponseEntity<Void> writeAuditLog(@RequestBody AuditLogInternalRequest request) {
        try {
            AuditAction action = AuditAction.valueOf(request.getAction());
            auditLogService.log(
                    request.getPerformedBy(),
                    action,
                    request.getResource(),
                    request.getResourceId(),
                    request.getDetail()
            );
        } catch (IllegalArgumentException e) {

            log.warn("Unknown AuditAction received: '{}' from service. Detail: {}",
                    request.getAction(), request.getDetail());
        }
        return ResponseEntity.noContent().build();
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    public static class AuditLogInternalRequest {
        private Long   performedBy;
        private String action;
        private String resource;
        private String resourceId;
        private String detail;
    }
}
