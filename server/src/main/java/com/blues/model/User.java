package com.blues.model;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "users")
public class User {

    @Id
    private String id;

    @Indexed(unique = true)
    private String email;

    private String password;

    private Role role = Role.WORKER;

    private Profile profile;

    private boolean emailVerified = false;

    private String verificationToken;

    @CreatedDate
    private Instant createdAt;

    @LastModifiedDate
    private Instant updatedAt;

    public enum Role {
        WORKER, AGENCY, TESDA;

        public static Role fromString(String value) {
            if (value == null)
                return WORKER;
            return switch (value.toLowerCase()) {
                case "worker" -> WORKER;
                case "agency" -> AGENCY;
                case "tesda" -> TESDA;
                default -> WORKER;
            };
        }
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Profile {
        private String firstName;
        private String lastName;
        private String agencyName;
        private String address;
        private String profilePicture;
        private String education;
        private List<String> skills = new ArrayList<>();
        private List<Certificate> certificates = new ArrayList<>();
        private boolean isVerified = false;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Certificate {
        private String id;
        private String name;
        private String image;
        private Instant uploadedAt = Instant.now();
        private boolean verified = false;
        private boolean rejected = false;
    }
}
