package com.blues.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class JobRequest {

    @NotBlank(message = "Job title is required")
    private String title;

    @NotBlank(message = "Salary range is required")
    private String salary;

    @NotBlank(message = "Location is required")
    private String location;

    @NotBlank(message = "Years of contract is required")
    private String yearsOfContract;

    @NotBlank(message = "Job description is required")
    private String description;

    private boolean isUrgent = false;
}
