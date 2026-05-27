package com.civicconnect.identity.service;

import com.civicconnect.identity.dto.request.SetupSecurityAnswersRequest;

import java.util.List;

public interface SecurityRecoveryService {

    List<String> getAvailableQuestions();

    void setupAnswers(Long citizenUserId, SetupSecurityAnswersRequest request);

    List<String> getQuestionsForEmail(String email);

    String verifyAnswerAndIssueResetToken(String email, String questionText, String answer);

    void resetPasswordWithToken(String resetToken, String newPassword);
}
