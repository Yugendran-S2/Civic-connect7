package com.civicconnect.citizen.feign.dto;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UserRegistrationRequest {
    private String name;
    private String email;
    private String password;
    private String phone;
}
