package com.civicconnect.servicerequest.service;

import com.civicconnect.servicerequest.dto.request.AssignOfficerRequest;
import com.civicconnect.servicerequest.dto.request.RequestStatusUpdateRequest;
import com.civicconnect.servicerequest.dto.request.ServiceRequestSubmitRequest;
import com.civicconnect.servicerequest.dto.response.RequestUpdateResponse;
import com.civicconnect.servicerequest.dto.response.ServiceRequestResponse;
import com.civicconnect.servicerequest.enums.ServiceRequestStatus;
import org.springframework.security.core.GrantedAuthority;

import java.util.Collection;
import java.util.List;

public interface ServiceRequestService {

    ServiceRequestResponse submitRequest(Long citizenUserId, ServiceRequestSubmitRequest request);

    ServiceRequestResponse assignOfficer(Long requestId, AssignOfficerRequest request, Long adminUserId);

    ServiceRequestResponse updateRequestStatus(Long requestId, RequestStatusUpdateRequest request, Long officerUserId);

    ServiceRequestResponse closeRequest(Long requestId, Long citizenUserId);

    void withdrawRequest(Long requestId, Long citizenUserId);

    ServiceRequestResponse updateRequest(Long requestId, Long citizenUserId, ServiceRequestSubmitRequest request);

    ServiceRequestResponse getRequestById(Long requestId);
    ServiceRequestResponse getRequestById(Long requestId, Long loggedInUserId, Collection<? extends GrantedAuthority> authorities);
    List<ServiceRequestResponse> getMyRequests(Long citizenUserId);
    List<ServiceRequestResponse> getRequestsByCitizenId(Long citizenId);
    List<ServiceRequestResponse> getRequestsByCitizenId(Long citizenId, Long loggedInUserId, Collection<? extends GrantedAuthority> authorities);
    List<ServiceRequestResponse> getRequestsByOfficerId(Long officerUserId);
    List<ServiceRequestResponse> getRequestsByStatus(ServiceRequestStatus status, Long loggedInUserId, Collection<? extends GrantedAuthority> authorities);

    List<RequestUpdateResponse> getRequestUpdates(Long requestId);
    List<RequestUpdateResponse> getRequestUpdates(Long requestId, Long loggedInUserId, Collection<? extends GrantedAuthority> authorities);
}

