package com.web.platform.repository;

import com.web.platform.entity.Status;
import com.web.platform.entity.Submission;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface SubmissionRepository extends JpaRepository<Submission, Long> {
    List<Submission> findByUserIdOrderBySubmissionTimeDesc(Long userId);
    long countByUserIdAndProblemIdAndSubmissionTimeAfter(Long userId, Long problemId, LocalDateTime time);
    boolean existsByUserIdAndProblemIdAndStatus(Long userId, Long problemId, Status status);
}
