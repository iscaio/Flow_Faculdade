package br.com.contractflow.auth.dto;

import br.com.contractflow.user.UserResponse;

public record AuthResponse(
        String token,
        UserResponse user
) {}
