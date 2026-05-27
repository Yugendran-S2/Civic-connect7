package com.civicconnect.identity.service.impl;

import com.civicconnect.identity.dto.request.SetupSecurityAnswersRequest;
import com.civicconnect.identity.entity.User;
import com.civicconnect.identity.enums.Role;
import com.civicconnect.identity.exception.InvalidOperationException;
import com.civicconnect.identity.exception.ResourceNotFoundException;
import com.civicconnect.identity.repository.UserRepository;
import com.civicconnect.identity.security.JwtUtil;
import com.civicconnect.identity.service.SecurityRecoveryService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Arrays;
import java.util.List;

@Service
@RequiredArgsConstructor
public class SecurityRecoveryServiceImpl implements SecurityRecoveryService {

    private final UserRepository  userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil         jwtUtil;

    private static final List<String> AVAILABLE_QUESTIONS = Arrays.asList(
            "What is the name of your first pet?",
            "What is your mother's maiden name?",
            "In what city were you born?",
            "What is the name of your first school?",
            "What is your favorite book?",
            "What is the model of your first car?",
            "What is the name of your best childhood friend?",
            "What is the name of the street you grew up on?"
    );

    @Override
    public List<String> getAvailableQuestions() {
        return AVAILABLE_QUESTIONS;
    }

    @Override
    @Transactional
    public void setupAnswers(Long citizenUserId, SetupSecurityAnswersRequest request) {
        User user = userRepository.findById(citizenUserId)
                .orElseThrow(() -> new ResourceNotFoundException("User", citizenUserId));

        if (user.getRole() != Role.CITIZEN) {
            throw new InvalidOperationException("Security questions are for citizens only.");
        }

        if (request.getQuestion1().equals(request.getQuestion2())
                || request.getQuestion1().equals(request.getQuestion3())
                || request.getQuestion2().equals(request.getQuestion3())) {
            throw new InvalidOperationException("Please pick three different questions.");
        }

        if (!AVAILABLE_QUESTIONS.contains(request.getQuestion1())
                || !AVAILABLE_QUESTIONS.contains(request.getQuestion2())
                || !AVAILABLE_QUESTIONS.contains(request.getQuestion3())) {
            throw new InvalidOperationException("Invalid question selection.");
        }

        user.setSecQuestion1(request.getQuestion1());
        user.setSecAnswer1(normalize(request.getAnswer1()));
        user.setSecQuestion2(request.getQuestion2());
        user.setSecAnswer2(normalize(request.getAnswer2()));
        user.setSecQuestion3(request.getQuestion3());
        user.setSecAnswer3(normalize(request.getAnswer3()));
        userRepository.save(user);
    }

    @Override
    public List<String> getQuestionsForEmail(String email) {
        User user = findCitizenByEmail(email);
        if (user.getSecQuestion1() == null) {
            throw new InvalidOperationException(
                    "Security questions are not set up for this account. Please contact the City Administrator.");
        }
        return Arrays.asList(user.getSecQuestion1(), user.getSecQuestion2(), user.getSecQuestion3());
    }

    @Override
    public String verifyAnswerAndIssueResetToken(String email, String questionText, String answer) {
        User user = findCitizenByEmail(email);

        String expected = null;
        if (questionText.equals(user.getSecQuestion1())) expected = user.getSecAnswer1();
        else if (questionText.equals(user.getSecQuestion2())) expected = user.getSecAnswer2();
        else if (questionText.equals(user.getSecQuestion3())) expected = user.getSecAnswer3();

        if (expected == null) {
            throw new InvalidOperationException("That question isn't one of your chosen questions.");
        }
        if (!expected.equals(normalize(answer))) {
            throw new InvalidOperationException("Incorrect answer.");
        }
        return jwtUtil.generateResetToken(user.getUserId());
    }

    @Override
    @Transactional
    public void resetPasswordWithToken(String resetToken, String newPassword) {
        Long userId;
        try {
            userId = jwtUtil.extractUserIdFromResetToken(resetToken);
        } catch (Exception e) {
            throw new InvalidOperationException("Reset link is invalid or has expired. Please try again.");
        }
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", userId));

        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);
    }

    private User findCitizenByEmail(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "No account found for email: " + email));
        if (user.getRole() != Role.CITIZEN) {
            throw new InvalidOperationException("This recovery flow is for citizens only.");
        }
        return user;
    }

    private String normalize(String s) {
        return s == null ? null : s.trim().toLowerCase();
    }
}
