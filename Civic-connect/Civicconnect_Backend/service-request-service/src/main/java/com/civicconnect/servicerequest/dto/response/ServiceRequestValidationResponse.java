package com.civicconnect.servicerequest.dto.response;

import com.civicconnect.servicerequest.enums.ServiceRequestStatus;
import com.civicconnect.servicerequest.enums.ServiceRequestType;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class ServiceRequestValidationResponse {

    private Long                 requestId;
    private Long                 citizenId;
    private Long                 citizenUserId;
    private Long                 assignedOfficerUserId;
    private ServiceRequestType   type;
    private ServiceRequestStatus status;
    private boolean              exists;
}
