package com.civicconnect.servicerequest.controller;

import com.civicconnect.servicerequest.dto.response.ServiceRequestValidationResponse;
import com.civicconnect.servicerequest.dto.request.StatusUpdateInternalRequest;
import com.civicconnect.servicerequest.entity.RequestUpdate;
import com.civicconnect.servicerequest.entity.ServiceRequest;
import com.civicconnect.servicerequest.repository.RequestUpdateRepository;
import com.civicconnect.servicerequest.repository.ServiceRequestRepository;
import io.swagger.v3.oas.annotations.Hidden;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@Hidden
@RestController
@RequestMapping("/internal/service-requests")
@RequiredArgsConstructor
public class ServiceRequestValidationController {

    private final ServiceRequestRepository serviceRequestRepository;
    private final RequestUpdateRepository  requestUpdateRepository;

    @GetMapping("/{requestId}")
    public ResponseEntity<ServiceRequestValidationResponse> getRequest(
            @PathVariable Long requestId) {
        return serviceRequestRepository.findById(requestId)
                .map(r -> ResponseEntity.ok(mapToValidation(r, true)))
                .orElseGet(() -> ResponseEntity.ok(
                        ServiceRequestValidationResponse.builder()
                                .requestId(requestId)
                                .exists(false)
                                .build()));
    }

    @PostMapping("/{requestId}/status")
    public ResponseEntity<Void> updateStatus(
            @PathVariable Long requestId,
            @RequestBody StatusUpdateInternalRequest request) {
        serviceRequestRepository.findById(requestId).ifPresent(sr -> {
            sr.setStatus(request.getStatus());
            serviceRequestRepository.save(sr);

            if (request.getOfficerUserId() != null) {
                RequestUpdate update = RequestUpdate.builder()
                        .serviceRequest(sr)
                        .officerUserId(request.getOfficerUserId())
                        .officerName(request.getOfficerName() != null
                                ? request.getOfficerName()
                                : "Officer#" + request.getOfficerUserId())
                        .notes(request.getNotes() != null && !request.getNotes().isBlank()
                                ? request.getNotes()
                                : "Status changed to " + request.getStatus())
                        .status(request.getStatus())
                        .build();
                requestUpdateRepository.save(update);
            }
        });
        return ResponseEntity.noContent().build();
    }

    private ServiceRequestValidationResponse mapToValidation(ServiceRequest r, boolean exists) {
        return ServiceRequestValidationResponse.builder()
                .requestId(r.getRequestId())
                .citizenId(r.getCitizenId())
                .citizenUserId(r.getCitizenUserId())
                .assignedOfficerUserId(r.getAssignedOfficerUserId())
                .type(r.getType())
                .status(r.getStatus())
                .exists(exists)
                .build();
    }
}
