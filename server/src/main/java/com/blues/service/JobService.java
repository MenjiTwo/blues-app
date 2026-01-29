package com.blues.service;

import com.blues.dto.JobRequest;
import com.blues.model.Job;
import com.blues.repository.JobRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class JobService {

    private final JobRepository jobRepository;

    public List<Job> getAllOpenJobs(String keyword, String location) {
        if (keyword != null && !keyword.isBlank() && location != null && !location.isBlank()) {
            return jobRepository.searchByKeywordAndLocation(keyword, location);
        } else if (keyword != null && !keyword.isBlank()) {
            return jobRepository.searchByKeyword(keyword);
        } else if (location != null && !location.isBlank()) {
            return jobRepository.searchByLocation(location);
        } else {
            return jobRepository.findByStatus(Job.JobStatus.OPEN);
        }
    }

    public List<Job> getAgencyJobs(String agencyId) {
        return jobRepository.findByAgencyId(agencyId);
    }

    public Job createJob(String agencyId, JobRequest request) {
        Job job = new Job();
        job.setAgencyId(agencyId);
        job.setTitle(request.getTitle());
        job.setSalary(request.getSalary());
        job.setLocation(request.getLocation());
        job.setYearsOfContract(request.getYearsOfContract());
        job.setDescription(request.getDescription());
        job.setUrgent(request.isUrgent());
        job.setStatus(Job.JobStatus.OPEN);

        return jobRepository.save(job);
    }

    public void deleteJob(String jobId, String agencyId) {
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new RuntimeException("Job not found"));

        if (!job.getAgencyId().equals(agencyId)) {
            throw new RuntimeException("Not authorized to delete this job");
        }

        jobRepository.delete(job);
    }

    public Job getJobById(String jobId) {
        return jobRepository.findById(jobId)
                .orElseThrow(() -> new RuntimeException("Job not found"));
    }
}
