package com.blues.service;

import com.blues.dto.AuthResponse;
import com.blues.dto.LoginRequest;
import com.blues.dto.RegisterRequest;
import com.blues.model.User;
import com.blues.repository.UserRepository;
import com.blues.security.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final EmailService emailService;

    public AuthResponse register(RegisterRequest request) {
        // Check if user already exists
        if (userRepository.existsByEmail(request.getEmail().toLowerCase())) {
            throw new RuntimeException("User already exists with this email");
        }

        // Create profile
        User.Profile profile = new User.Profile();
        if (request.getProfile() != null) {
            profile.setFirstName(request.getProfile().getFirstName());
            profile.setLastName(request.getProfile().getLastName());
            profile.setAgencyName(request.getProfile().getAgencyName());
            profile.setAddress(request.getProfile().getAddress());
        }
        profile.setSkills(new ArrayList<>());
        profile.setCertificates(new ArrayList<>());

        // Create user
        User user = new User();
        user.setEmail(request.getEmail().toLowerCase().trim());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole(User.Role.fromString(request.getRole()));
        user.setProfile(profile);

        // Generate verification token
        String verificationToken = UUID.randomUUID().toString();
        user.setVerificationToken(verificationToken);
        user.setEmailVerified(false);

        user = userRepository.save(user);

        // Send verification email
        emailService.sendVerificationEmail(user.getEmail(), verificationToken);

        String token = jwtUtil.generateToken(user.getId());

        return AuthResponse.from(user, token,
                "User registered successfully. Please check your email to verify your account.");
    }

    public AuthResponse login(LoginRequest request) {
        User user = userRepository.findByEmail(request.getEmail().toLowerCase())
                .orElseThrow(() -> new RuntimeException("Invalid credentials"));

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new RuntimeException("Invalid credentials");
        }

        if (!user.isEmailVerified()) {
            throw new RuntimeException("Please verify your email address first.");
        }

        String token = jwtUtil.generateToken(user.getId());

        return AuthResponse.from(user, token, "Login successful");
    }

    public User addCertificate(String userId, String name, String image) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (user.getProfile() == null) {
            user.setProfile(new User.Profile());
        }
        if (user.getProfile().getCertificates() == null) {
            user.getProfile().setCertificates(new ArrayList<>());
        }

        User.Certificate cert = new User.Certificate();
        cert.setId(UUID.randomUUID().toString());
        cert.setName(name);
        cert.setImage(image);

        user.getProfile().getCertificates().add(cert);

        return userRepository.save(user);
    }

    public User updateProfilePicture(String userId, String image) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (user.getProfile() == null) {
            user.setProfile(new User.Profile());
        }
        user.getProfile().setProfilePicture(image);

        return userRepository.save(user);
    }

    public User updateProfile(String userId, String education, List<String> skills) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (user.getProfile() == null) {
            user.setProfile(new User.Profile());
        }
        if (education != null) {
            user.getProfile().setEducation(education);
        }
        if (skills != null) {
            user.getProfile().setSkills(skills);
        }

        return userRepository.save(user);
    }

    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    public User verifyCertificate(String userId, String certId, Boolean verified, Boolean rejected) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (user.getProfile() == null || user.getProfile().getCertificates() == null) {
            throw new RuntimeException("Certificate not found");
        }

        Optional<User.Certificate> certOpt = user.getProfile().getCertificates().stream()
                .filter(c -> certId.equals(c.getId()))
                .findFirst();

        if (certOpt.isEmpty()) {
            throw new RuntimeException("Certificate not found");
        }

        User.Certificate cert = certOpt.get();

        if (verified != null && verified) {
            cert.setVerified(true);
            cert.setRejected(false);
        } else if (rejected != null && rejected) {
            cert.setVerified(false);
            cert.setRejected(true);
        } else if (verified != null && !verified) {
            cert.setVerified(false);
        }

        return userRepository.save(user);
    }

    public boolean verifyEmail(String token) {
        Optional<User> userOpt = userRepository.findByVerificationToken(token);
        if (userOpt.isEmpty()) {
            return false;
        }

        User user = userOpt.get();
        user.setEmailVerified(true);
        user.setVerificationToken(null);
        userRepository.save(user);
        return true;
    }
}
