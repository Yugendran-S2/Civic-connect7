package com.civicconnect.resolution.feign.dto;

import lombok.*;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class SendNotificationRequest {
    private Long   userId;
    private Long   requestId;
    private Long   resolutionId;
    private String message;
    private String category;
}
