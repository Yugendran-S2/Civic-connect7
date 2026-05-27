package com.civicconnect.resolution.dto.response;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class ResolutionValidationResponse {
    private Long    resolutionId;
    private Long    requestId;
    private Long    officerUserId;
    private String  status;
    private boolean exists;
}
