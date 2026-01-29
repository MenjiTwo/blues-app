package com.blues.repository;

import com.blues.model.Job;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.Instant;
import java.util.List;

@Repository
public interface JobRepository extends MongoRepository<Job, String> {
    List<Job> findByAgencyId(String agencyId);

    List<Job> findByStatus(Job.JobStatus status);

    List<Job> findByAgencyIdAndStatus(String agencyId, Job.JobStatus status);

    @Query("{'status': 'OPEN', '$or': [{'title': {$regex: ?0, $options: 'i'}}, {'description': {$regex: ?0, $options: 'i'}}]}")
    List<Job> searchByKeyword(String keyword);

    @Query("{'status': 'OPEN', 'location': {$regex: ?0, $options: 'i'}}")
    List<Job> searchByLocation(String location);

    @Query("{'status': 'OPEN', '$or': [{'title': {$regex: ?0, $options: 'i'}}, {'description': {$regex: ?0, $options: 'i'}}], 'location': {$regex: ?1, $options: 'i'}}")
    List<Job> searchByKeywordAndLocation(String keyword, String location);

    long countByAgencyId(String agencyId);

    long countByAgencyIdAndStatus(String agencyId, Job.JobStatus status);

    long countByCreatedAtAfter(Instant date);

    long countByAgencyIdAndCreatedAtAfter(String agencyId, Instant date);
}
