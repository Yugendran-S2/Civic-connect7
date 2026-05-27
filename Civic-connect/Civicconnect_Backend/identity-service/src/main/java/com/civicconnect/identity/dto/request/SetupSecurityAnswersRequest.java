package com.civicconnect.identity.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class SetupSecurityAnswersRequest {

    @NotBlank(message = "Question 1 is required")
    private String question1;

    @NotBlank(message = "Answer 1 is required")
    private String answer1;

    @NotBlank(message = "Question 2 is required")
    private String question2;

    @NotBlank(message = "Answer 2 is required")
    private String answer2;

    @NotBlank(message = "Question 3 is required")
    private String question3;

    @NotBlank(message = "Answer 3 is required")
    private String answer3;
}
