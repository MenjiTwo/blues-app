package com.blues.model;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;

import java.time.Instant;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "applications")
@CompoundIndex(name = "job_worker_idx", def = "{'jobId': 1, 'workerId': 1}", unique = true)
public class Application {
    
    @Id
    private String id;
    
    private String jobId;
    
    private String workerId;
    
    private ApplicationStatus status = ApplicationStatus.PENDING;
    
    @CreatedDate
    private Instant createdAt;
    
    @LastModifiedDate
    private Instant updatedAt;
    
    public enum ApplicationStatus {
        PENDING, ACCEPTED, REJECTED;
        
        public static ApplicationStatus fromString(String value) {
            if (value == null) return PENDING;
            return switch (value.toLowerCase()) {
                case "pending" -> PENDING;
                case "accepted" -> ACCEPTED;
                case "rejected" -> REJECTED;
                default -> PENDING;
            };
        }
    }
}
