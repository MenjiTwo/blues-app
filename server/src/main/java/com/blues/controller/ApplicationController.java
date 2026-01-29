package com.blues.controller;

import com.blues.dto.ApiResponse;
import com.blues.model.Application;
import com.blues.model.User;
import com.blues.repository.UserRepository;
import com.blues.service.ApplicationService;
import com.blues.service.JobService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/applications")
@RequiredArgsConstructor
public class ApplicationController {

    private final ApplicationService applicationService;
    private final JobService jobService;
    private final UserRepository userRepository;

    @PostMapping
    public ResponseEntity<?> applyForJob(@AuthenticationPrincipal User user,
            @RequestBody Map<String, String> request) {
        try {
            if (user.getRole() != User.Role.WORKER) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(ApiResponse.error("Only workers can apply"));
            }

            String jobId = request.get("jobId");
            Application application = applicationService.applyForJob(jobId, user.getId());
            return ResponseEntity.status(HttpStatus.CREATED).body(application);
        } catch (RuntimeException e) {
            if (e.getMessage().contains("Already applied")) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body(ApiResponse.error(e.getMessage()));
            }
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(e.getMessage()));
        }
    }

    @GetMapping("/job/{jobId}")
    public ResponseEntity<?> getJobApplicants(@AuthenticationPrincipal User user,
            @PathVariable String jobId) {
        try {
            List<Application> applications = applicationService.getJobApplicants(jobId, user.getId());

            // Populate worker details
            List<Map<String, Object>> result = applications.stream().map(app -> {
                User worker = userRepository.findById(app.getWorkerId()).orElse(null);
                Map<String, Object> appMap = new java.util.HashMap<>();
                appMap.put("_id", app.getId());
                appMap.put("jobId", app.getJobId());
                appMap.put("workerId", worker != null ? Map.of(
                        "_id", worker.getId(),
                        "email", worker.getEmail(),
                        "profile", worker.getProfile()) : app.getWorkerId());
                appMap.put("status", app.getStatus().name().toLowerCase());
                appMap.put("createdAt", app.getCreatedAt());
                appMap.put("updatedAt", app.getUpdatedAt());
                return appMap;
            }).collect(Collectors.toList());

            return ResponseEntity.ok(result);
        } catch (RuntimeException e) {
            if (e.getMessage().contains("not found")) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(e.getMessage()));
            }
            if (e.getMessage().contains("Not authorized")) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(ApiResponse.error(e.getMessage()));
            }
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(e.getMessage()));
        }
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<?> updateApplicationStatus(@AuthenticationPrincipal User user,
            @PathVariable String id,
            @RequestBody Map<String, String> request) {
        try {
            String status = request.get("status");
            Application application = applicationService.updateApplicationStatus(id, user.getId(), status);
            return ResponseEntity.ok(application);
        } catch (RuntimeException e) {
            if (e.getMessage().contains("not found")) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(e.getMessage()));
            }
            if (e.getMessage().contains("Not authorized")) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(ApiResponse.error(e.getMessage()));
            }
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(e.getMessage()));
        }
    }

    @GetMapping("/my")
    public ResponseEntity<?> getMyApplications(@AuthenticationPrincipal User user) {
        try {
            List<Application> applications = applicationService.getMyApplications(user.getId());

            // Populate job details
            List<Map<String, Object>> result = applications.stream().map(app -> {
                Map<String, Object> appMap = new java.util.HashMap<>();
                appMap.put("_id", app.getId());
                appMap.put("jobId", jobService.getJobById(app.getJobId()));
                appMap.put("workerId", app.getWorkerId());
                appMap.put("status", app.getStatus().name().toLowerCase());
                appMap.put("createdAt", app.getCreatedAt());
                appMap.put("updatedAt", app.getUpdatedAt());
                return appMap;
            }).collect(Collectors.toList());

            return ResponseEntity.ok(result);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(e.getMessage()));
        }
    }
}
