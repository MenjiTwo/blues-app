package com.blues.controller;

import com.blues.dto.*;
import com.blues.model.User;
import com.blues.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/register")
    public ResponseEntity<?> register(@Valid @RequestBody RegisterRequest request) {
        try {
            AuthResponse response = authService.register(request);
            return ResponseEntity.status(HttpStatus.CREATED).body(response);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(e.getMessage()));
        }
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody LoginRequest request) {
        try {
            AuthResponse response = authService.login(request);
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiResponse.error(e.getMessage()));
        }
    }

    @GetMapping("/verify")
    public ResponseEntity<String> verifyEmail(@RequestParam String token) {
        boolean success = authService.verifyEmail(token);
        if (success) {
            return ResponseEntity.ok(
                    "<html><body style='font-family: sans-serif; text-align: center; padding: 50px;'>" +
                            "<h1 style='color: #4CAF50;'>✓ Email Verified!</h1>" +
                            "<p>Your email has been verified successfully.</p>" +
                            "<p>You can now close this window and use the app.</p>" +
                            "</body></html>");
        } else {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(
                    "<html><body style='font-family: sans-serif; text-align: center; padding: 50px;'>" +
                            "<h1 style='color: #f44336;'>✗ Verification Failed</h1>" +
                            "<p>Invalid or expired verification link.</p>" +
                            "</body></html>");
        }
    }

    @PostMapping("/certificate")
    public ResponseEntity<?> addCertificate(@AuthenticationPrincipal User user,
            @RequestBody Map<String, String> request) {
        try {
            String name = request.get("name");
            String image = request.get("image");

            if (name == null || image == null) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error("Certificate name and image are required"));
            }

            User updated = authService.addCertificate(user.getId(), name, image);
            return ResponseEntity.status(HttpStatus.CREATED).body(Map.of(
                    "success", true,
                    "message", "Certificate added successfully",
                    "user", Map.of(
                            "id", updated.getId(),
                            "email", updated.getEmail(),
                            "role", updated.getRole().name().toLowerCase(),
                            "profile", updated.getProfile())));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(e.getMessage()));
        }
    }

    @PostMapping("/profile-picture")
    public ResponseEntity<?> updateProfilePicture(@AuthenticationPrincipal User user,
            @RequestBody Map<String, String> request) {
        try {
            String image = request.get("image");

            if (image == null) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error("Image is required"));
            }

            User updated = authService.updateProfilePicture(user.getId(), image);
            return ResponseEntity.ok(Map.of(
                    "success", true,
                    "message", "Profile picture updated",
                    "user", Map.of(
                            "id", updated.getId(),
                            "email", updated.getEmail(),
                            "role", updated.getRole().name().toLowerCase(),
                            "profile", updated.getProfile())));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(e.getMessage()));
        }
    }

    @PutMapping("/profile")
    public ResponseEntity<?> updateProfile(@AuthenticationPrincipal User user,
            @RequestBody Map<String, Object> request) {
        try {
            String education = (String) request.get("education");
            @SuppressWarnings("unchecked")
            List<String> skills = (List<String>) request.get("skills");

            User updated = authService.updateProfile(user.getId(), education, skills);
            return ResponseEntity.ok(Map.of(
                    "success", true,
                    "message", "Profile updated",
                    "user", Map.of(
                            "id", updated.getId(),
                            "email", updated.getEmail(),
                            "role", updated.getRole().name().toLowerCase(),
                            "profile", updated.getProfile())));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(e.getMessage()));
        }
    }

    @GetMapping("/users")
    public ResponseEntity<?> getUsers(@AuthenticationPrincipal User user) {
        try {
            List<User> users = authService.getAllUsers();
            // Remove passwords from response
            users.forEach(u -> u.setPassword(null));
            return ResponseEntity.ok(users);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(e.getMessage()));
        }
    }

    @PatchMapping("/certificate/{userId}/{certId}/verify")
    public ResponseEntity<?> verifyCertificate(@PathVariable String userId,
            @PathVariable String certId,
            @RequestBody Map<String, Boolean> request) {
        try {
            Boolean verified = request.get("verified");
            Boolean rejected = request.get("rejected");

            User updated = authService.verifyCertificate(userId, certId, verified, rejected);

            // Find the certificate
            User.Certificate cert = updated.getProfile().getCertificates().stream()
                    .filter(c -> certId.equals(c.getId()))
                    .findFirst()
                    .orElse(null);

            return ResponseEntity.ok(Map.of(
                    "success", true,
                    "message", verified != null && verified ? "Certificate verified" : "Certificate updated",
                    "certificate", cert));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(e.getMessage()));
        }
    }
}
