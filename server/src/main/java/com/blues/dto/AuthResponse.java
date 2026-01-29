package com.blues.dto;

import com.blues.model.User;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AuthResponse {
    private boolean success;
    private String message;
    private String token;
    private UserDto user;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class UserDto {
        private String id;
        private String email;
        private String role;
        private User.Profile profile;
    }

    public static AuthResponse from(User user, String token, String message) {
        return AuthResponse.builder()
                .success(true)
                .message(message)
                .token(token)
                .user(UserDto.builder()
                        .id(user.getId())
                        .email(user.getEmail())
                        .role(user.getRole().name().toLowerCase())
                        .profile(user.getProfile())
                        .build())
                .build();
    }
}
