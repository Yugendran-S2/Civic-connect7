package com.civicconnect.servicerequest.feign.dto;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CitizenValidationResponse {
    private Long   citizenId;
    private Long   userId;
    private String name;
    private String email;
    private String accountStatus;
    private boolean exists;
}
