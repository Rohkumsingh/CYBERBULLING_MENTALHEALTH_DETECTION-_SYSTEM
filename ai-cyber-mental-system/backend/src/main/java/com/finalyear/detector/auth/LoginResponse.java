package com.finalyear.detector.auth;

public record LoginResponse(
    String token,
    String username,
    String role
) {}
