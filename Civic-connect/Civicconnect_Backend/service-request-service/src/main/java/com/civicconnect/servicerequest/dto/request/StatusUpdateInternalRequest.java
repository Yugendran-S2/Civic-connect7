package com.civicconnect.servicerequest.dto.request;

import com.civicconnect.servicerequest.enums.ServiceRequestStatus;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class StatusUpdateInternalRequest {
    private ServiceRequestStatus status;

    private Long   officerUserId;
    private String officerName;
    private String notes;
}
