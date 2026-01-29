package com.blues.model;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;

import java.time.Instant;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "jobs")
public class Job {
    
    @Id
    private String id;
    
    private String agencyId;
    
    private String title;
    
    private String salary;
    
    private String location;
    
    private String yearsOfContract;
    
    private String description;
    
    private boolean isUrgent = false;
    
    private JobStatus status = JobStatus.OPEN;
    
    @CreatedDate
    private Instant createdAt;
    
    @LastModifiedDate
    private Instant updatedAt;
    
    public enum JobStatus {
        OPEN, CLOSED;
        
        public static JobStatus fromString(String value) {
            if (value == null) return OPEN;
            return switch (value.toLowerCase()) {
                case "open" -> OPEN;
                case "closed" -> CLOSED;
                default -> OPEN;
            };
        }
    }
}
