package com.blues.controller;

import com.blues.dto.ApiResponse;
import com.blues.dto.JobRequest;
import com.blues.model.Job;
import com.blues.model.User;
import com.blues.service.JobService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/jobs")
@RequiredArgsConstructor
public class JobController {

    private final JobService jobService;

    @GetMapping
    public ResponseEntity<?> getAllJobs(@RequestParam(required = false) String keyword,
            @RequestParam(required = false) String location) {
        try {
            List<Job> jobs = jobService.getAllOpenJobs(keyword, location);
            return ResponseEntity.ok(jobs);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(e.getMessage()));
        }
    }

    @GetMapping("/my-jobs")
    public ResponseEntity<?> getMyJobs(@AuthenticationPrincipal User user) {
        try {
            if (user.getRole() != User.Role.AGENCY) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(ApiResponse.error("Not authorized as an agency"));
            }
            List<Job> jobs = jobService.getAgencyJobs(user.getId());
            return ResponseEntity.ok(jobs);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(e.getMessage()));
        }
    }

    @PostMapping
    public ResponseEntity<?> createJob(@AuthenticationPrincipal User user,
            @Valid @RequestBody JobRequest request) {
        try {
            if (user.getRole() != User.Role.AGENCY) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(ApiResponse.error("Not authorized as an agency"));
            }
            Job job = jobService.createJob(user.getId(), request);
            return ResponseEntity.status(HttpStatus.CREATED).body(job);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(e.getMessage()));
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteJob(@AuthenticationPrincipal User user,
            @PathVariable String id) {
        try {
            if (user.getRole() != User.Role.AGENCY) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(ApiResponse.error("Not authorized as an agency"));
            }
            jobService.deleteJob(id, user.getId());
            return ResponseEntity.ok(Map.of("message", "Job removed"));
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
}
