package com.civicconnect.identity.service;

import com.civicconnect.identity.dto.request.CreateStaffRequest;
import com.civicconnect.identity.dto.response.StaffResponse;
import com.civicconnect.identity.enums.Role;
import com.civicconnect.identity.enums.UserStatus;

import java.util.List;

public interface UserService {

    StaffResponse createStaff(CreateStaffRequest request, Long adminId);

    StaffResponse registerStaffPublic(CreateStaffRequest request);

    List<StaffResponse> getStaffByRole(Role role);

    StaffResponse getStaffById(Long userId);

    StaffResponse updateStaffStatus(Long userId, UserStatus newStatus, Long adminId);

    StaffResponse getMyProfile(Long userId);

    StaffResponse updateMyProfile(Long userId, com.civicconnect.identity.dto.request.UpdateMyProfileRequest request);

    void flagStaffForPasswordChange(Long staffUserId, Long adminId);

    void forcePasswordChange(Long userId, String newPassword);
}
