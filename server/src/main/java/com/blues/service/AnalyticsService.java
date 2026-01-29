package com.blues.service;

import com.blues.model.Application;
import com.blues.model.Job;
import com.blues.model.User;
import com.blues.repository.ApplicationRepository;
import com.blues.repository.JobRepository;
import com.blues.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AnalyticsService {

    private final UserRepository userRepository;
    private final JobRepository jobRepository;
    private final ApplicationRepository applicationRepository;

    public Map<String, Object> getDashboardStats(User user) {
        Map<String, Object> result = new HashMap<>();
        User.Role role = user.getRole();
        String agencyId = user.getId();

        Instant sevenDaysAgo = Instant.now().minus(7, ChronoUnit.DAYS);

        Map<String, Object> users = new HashMap<>();
        Map<String, Object> jobs = new HashMap<>();
        Map<String, Object> applications = new HashMap<>();
        Map<String, Object> recentActivity = new HashMap<>();

        if (role == User.Role.AGENCY) {
            // Agency sees only their own data
            long jobCount = jobRepository.countByAgencyId(agencyId);
            long openJobCount = jobRepository.countByAgencyIdAndStatus(agencyId, Job.JobStatus.OPEN);
            long closedJobCount = jobRepository.countByAgencyIdAndStatus(agencyId, Job.JobStatus.CLOSED);

            List<String> jobIds = jobRepository.findByAgencyId(agencyId).stream()
                    .map(Job::getId)
                    .collect(Collectors.toList());

            long applicationCount = jobIds.isEmpty() ? 0 : applicationRepository.countByJobIdIn(jobIds);
            long pendingApps = jobIds.isEmpty() ? 0
                    : applicationRepository.countByJobIdInAndStatus(jobIds, Application.ApplicationStatus.PENDING);
            long acceptedApps = jobIds.isEmpty() ? 0
                    : applicationRepository.countByJobIdInAndStatus(jobIds, Application.ApplicationStatus.ACCEPTED);
            long rejectedApps = jobIds.isEmpty() ? 0
                    : applicationRepository.countByJobIdInAndStatus(jobIds, Application.ApplicationStatus.REJECTED);

            users.put("total", 0);
            users.put("worker", 0);
            users.put("agency", 0);
            users.put("tesda", 0);

            jobs.put("total", jobCount);
            jobs.put("open", openJobCount);
            jobs.put("closed", closedJobCount);

            applications.put("total", applicationCount);
            applications.put("pending", pendingApps);
            applications.put("accepted", acceptedApps);
            applications.put("rejected", rejectedApps);

            recentActivity.put("users", 0);
            recentActivity.put("jobs", jobRepository.countByAgencyIdAndCreatedAtAfter(agencyId, sevenDaysAgo));
            recentActivity.put("applications",
                    jobIds.isEmpty() ? 0 : applicationRepository.countByJobIdInAndCreatedAtAfter(jobIds, sevenDaysAgo));

        } else if (role == User.Role.TESDA) {
            // TESDA sees global data
            long userCount = userRepository.count();
            long workerCount = userRepository.countByRole(User.Role.WORKER);
            long agencyCount = userRepository.countByRole(User.Role.AGENCY);
            long tesdaCount = userRepository.countByRole(User.Role.TESDA);

            long jobCount = jobRepository.count();
            long openJobCount = jobRepository.findByStatus(Job.JobStatus.OPEN).size();
            long closedJobCount = jobRepository.findByStatus(Job.JobStatus.CLOSED).size();

            long applicationCount = applicationRepository.count();
            long pendingApps = applicationRepository.countByStatus(Application.ApplicationStatus.PENDING);
            long acceptedApps = applicationRepository.countByStatus(Application.ApplicationStatus.ACCEPTED);
            long rejectedApps = applicationRepository.countByStatus(Application.ApplicationStatus.REJECTED);

            users.put("total", userCount);
            users.put("worker", workerCount);
            users.put("agency", agencyCount);
            users.put("tesda", tesdaCount);

            jobs.put("total", jobCount);
            jobs.put("open", openJobCount);
            jobs.put("closed", closedJobCount);

            applications.put("total", applicationCount);
            applications.put("pending", pendingApps);
            applications.put("accepted", acceptedApps);
            applications.put("rejected", rejectedApps);

            recentActivity.put("users", userRepository.countByCreatedAtAfter(sevenDaysAgo));
            recentActivity.put("jobs", jobRepository.countByCreatedAtAfter(sevenDaysAgo));
            recentActivity.put("applications", applicationRepository.countByCreatedAtAfter(sevenDaysAgo));
        } else {
            // Default: all stats remain 0
            users.put("total", 0);
            users.put("worker", 0);
            users.put("agency", 0);
            users.put("tesda", 0);

            jobs.put("total", 0);
            jobs.put("open", 0);
            jobs.put("closed", 0);

            applications.put("total", 0);
            applications.put("pending", 0);
            applications.put("accepted", 0);
            applications.put("rejected", 0);

            recentActivity.put("users", 0);
            recentActivity.put("jobs", 0);
            recentActivity.put("applications", 0);
        }

        result.put("users", users);
        result.put("jobs", jobs);
        result.put("applications", applications);
        result.put("recentActivity", recentActivity);
        result.put("trends", Map.of("jobs", List.of(), "applications", List.of()));

        return result;
    }
}
