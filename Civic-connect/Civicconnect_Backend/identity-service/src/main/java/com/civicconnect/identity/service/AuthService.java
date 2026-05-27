package com.civicconnect.identity.service;

import com.civicconnect.identity.dto.request.LoginRequest;
import com.civicconnect.identity.dto.response.LoginResponse;

public interface AuthService {
    LoginResponse login(LoginRequest request);
}
