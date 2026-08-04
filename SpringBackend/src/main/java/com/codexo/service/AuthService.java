package com.codexo.service;

import com.codexo.dto.*;

public interface AuthService {

    AuthResponse register(RegisterRequest request);

    AuthResponse login(LoginRequest request);

    AuthResponse googleLogin(GoogleLoginRequest request);

    void sendForgotPasswordOtp(String email);

    void resetPassword(ResetPasswordRequest request);
}
