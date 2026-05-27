package com.civicconnect.resolution.feign.dto;

import lombok.*;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class StatusUpdateRequest {
    private String status;
    private Long   officerUserId;
    private String officerName;
    private String notes;
}
