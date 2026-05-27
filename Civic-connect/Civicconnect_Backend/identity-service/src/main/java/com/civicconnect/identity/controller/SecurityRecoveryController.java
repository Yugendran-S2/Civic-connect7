package com.civicconnect.identity.controller;

import com.civicconnect.identity.dto.request.ForgotPasswordRequest;
import com.civicconnect.identity.dto.request.ResetPasswordWithTokenRequest;
import com.civicconnect.identity.dto.request.SetupSecurityAnswersRequest;
import com.civicconnect.identity.dto.request.VerifyAnswerRequest;
import com.civicconnect.identity.service.SecurityRecoveryService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/auth/security")
@RequiredArgsConstructor
@Tag(name = "Security Questions", description = "Citizen security questions + password recovery")
public class SecurityRecoveryController {

    private final SecurityRecoveryService recoveryService;

    @Operation(summary = "Get the list of available security questions")
    @GetMapping("/questions")
    public ResponseEntity<List<String>> listQuestions() {
        return ResponseEntity.ok(recoveryService.getAvailableQuestions());
    }

    @Operation(summary = "Step 1 — given an email, return the citizen's 3 chosen questions (no answers)")
    @PostMapping("/forgot")
    public ResponseEntity<List<String>> forgotPassword(@Valid @RequestBody ForgotPasswordRequest request) {
        return ResponseEntity.ok(recoveryService.getQuestionsForEmail(request.getEmail()));
    }

    @Operation(summary = "Step 2 — verify one (question, answer). On success returns a short-lived reset token")
    @PostMapping("/verify")
    public ResponseEntity<Map<String, String>> verifyAnswer(@Valid @RequestBody VerifyAnswerRequest request) {
        String token = recoveryService.verifyAnswerAndIssueResetToken(
                request.getEmail(), request.getQuestion(), request.getAnswer());
        return ResponseEntity.ok(Map.of("resetToken", token));
    }

    @Operation(summary = "Step 3 — consume the reset token and set a new password")
    @PostMapping("/reset")
    public ResponseEntity<Map<String, String>> resetPassword(@Valid @RequestBody ResetPasswordWithTokenRequest request) {
        recoveryService.resetPasswordWithToken(request.getResetToken(), request.getNewPassword());
        return ResponseEntity.ok(Map.of("message", "Password reset successful. Please login with your new password."));
    }

    @Operation(summary = "Citizen sets up (or replaces) their 3 security questions and answers")
    @PreAuthorize("hasRole('CITIZEN')")
    @PostMapping("/setup")
    public ResponseEntity<Map<String, String>> setupAnswers(
            @Valid @RequestBody SetupSecurityAnswersRequest request,
            Authentication authentication) {
        Long userId = extractUserId(authentication);
        recoveryService.setupAnswers(userId, request);
        return ResponseEntity.ok(Map.of("message", "Security questions saved."));
    }

    private Long extractUserId(Authentication auth) {
        return ((Number) ((UsernamePasswordAuthenticationToken) auth).getDetails()).longValue();
    }
}
