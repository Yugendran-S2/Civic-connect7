package com.civicconnect.compliance.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CreateAuditRecordRequest {

    @NotNull(message = "Officer ID is required (the officer being audited)")
    private Long officerUserId;

    @NotBlank(message = "Scope is required")
    private String scope;
}
