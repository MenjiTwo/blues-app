package com.blues.service;

import com.blues.model.Application;
import com.blues.model.Job;
import com.blues.repository.ApplicationRepository;
import com.blues.repository.JobRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ApplicationService {

    private final ApplicationRepository applicationRepository;
    private final JobRepository jobRepository;

    public Application applyForJob(String jobId, String workerId) {
        // Check if already applied
        if (applicationRepository.existsByJobIdAndWorkerId(jobId, workerId)) {
            throw new RuntimeException("Already applied to this job");
        }

        Application application = new Application();
        application.setJobId(jobId);
        application.setWorkerId(workerId);
        application.setStatus(Application.ApplicationStatus.PENDING);

        return applicationRepository.save(application);
    }

    public List<Application> getJobApplicants(String jobId, String agencyId) {
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new RuntimeException("Job not found"));

        if (!job.getAgencyId().equals(agencyId)) {
            throw new RuntimeException("Not authorized");
        }

        return applicationRepository.findByJobId(jobId);
    }

    public Application updateApplicationStatus(String applicationId, String agencyId, String status) {
        Application application = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new RuntimeException("Application not found"));

        Job job = jobRepository.findById(application.getJobId())
                .orElseThrow(() -> new RuntimeException("Job not found"));

        if (!job.getAgencyId().equals(agencyId)) {
            throw new RuntimeException("Not authorized");
        }

        application.setStatus(Application.ApplicationStatus.fromString(status));
        return applicationRepository.save(application);
    }

    public List<Application> getMyApplications(String workerId) {
        return applicationRepository.findByWorkerId(workerId);
    }
}
