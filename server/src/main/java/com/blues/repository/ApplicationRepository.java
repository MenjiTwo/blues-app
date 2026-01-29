package com.blues.repository;

import com.blues.model.Application;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

@Repository
public interface ApplicationRepository extends MongoRepository<Application, String> {
    List<Application> findByJobId(String jobId);

    List<Application> findByWorkerId(String workerId);

    List<Application> findByJobIdIn(List<String> jobIds);

    Optional<Application> findByJobIdAndWorkerId(String jobId, String workerId);

    boolean existsByJobIdAndWorkerId(String jobId, String workerId);

    long countByJobIdIn(List<String> jobIds);

    long countByStatus(Application.ApplicationStatus status);

    long countByJobIdInAndStatus(List<String> jobIds, Application.ApplicationStatus status);

    long countByCreatedAtAfter(Instant date);

    long countByJobIdInAndCreatedAtAfter(List<String> jobIds, Instant date);
}
