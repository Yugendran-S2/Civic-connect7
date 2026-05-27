package com.civicconnect.citizen.service;

import com.civicconnect.citizen.dto.request.CitizenRegistrationRequest;
import com.civicconnect.citizen.dto.request.DocumentVerificationRequest;
import com.civicconnect.citizen.dto.request.UpdateCitizenProfileRequest;
import com.civicconnect.citizen.dto.response.CitizenDocumentResponse;
import com.civicconnect.citizen.dto.response.CitizenResponse;
import com.civicconnect.citizen.enums.DocType;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

public interface CitizenService {

    CitizenResponse registerCitizen(CitizenRegistrationRequest request);

    CitizenResponse getCitizenById(Long citizenId);
    CitizenResponse getCitizenByUserId(Long userId);
    List<CitizenResponse> getAllCitizens();

    CitizenResponse updateCitizenProfile(Long citizenId, UpdateCitizenProfileRequest request, Long requestingUserId);
    CitizenResponse updateMyProfile(UpdateCitizenProfileRequest request, Long userId);

    CitizenDocumentResponse uploadDocument(Long citizenId, DocType docType, MultipartFile file, Long requestingUserId);
    CitizenDocumentResponse uploadMyDocument(DocType docType, MultipartFile file, Long userId);

    List<CitizenDocumentResponse> getDocumentsByCitizenId(Long citizenId);
    List<CitizenDocumentResponse> getMyDocuments(Long userId);
    List<CitizenDocumentResponse> getPendingDocuments();
    CitizenDocumentResponse getDocumentById(Long documentId);

    CitizenDocumentResponse verifyDocument(Long documentId, DocumentVerificationRequest request, Long officerId);

    void deactivateCitizen(Long citizenId, Long adminId);
}
