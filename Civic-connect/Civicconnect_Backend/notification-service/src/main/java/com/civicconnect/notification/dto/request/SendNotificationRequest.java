package com.civicconnect.notification.dto.request;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class SendNotificationRequest {
    private Long   userId;
    private Long   requestId;
    private Long   resolutionId;
    private String message;
    private String category;
}
