package com.civicconnect.citizen.dto.response;

import com.civicconnect.citizen.enums.UserStatus;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class CitizenValidationResponse {

    private Long       citizenId;
    private Long       userId;
    private String     name;
    private String     email;
    private UserStatus accountStatus;
    private boolean    exists;
}
