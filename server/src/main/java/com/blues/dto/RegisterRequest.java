package com.blues.dto;

import com.blues.model.User;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class RegisterRequest {

    @NotBlank(message = "Email is required")
    @Email(message = "Please use a valid email address")
    private String email;

    @NotBlank(message = "Password is required")
    @Size(min = 6, message = "Password must be at least 6 characters")
    private String password;

    private String role;

    private ProfileDto profile;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ProfileDto {
        private String firstName;
        private String lastName;
        private String agencyName;
        private String address;
    }
}
