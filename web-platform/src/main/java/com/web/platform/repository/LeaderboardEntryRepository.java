package com.web.platform.repository;

import com.web.platform.entity.LeaderboardEntry;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface LeaderboardEntryRepository extends JpaRepository<LeaderboardEntry, Long> {
    Optional<LeaderboardEntry> findByUserId(Long userId);
    List<LeaderboardEntry> findAllByOrderByScoreDescSolvedCountDescLastSubmissionTimeAsc();
}
