package com.web.platform.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name="leaderboard_entries")
public class LeaderboardEntry {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "user_id", unique = true, nullable = false)
    private User user;

    private Integer score = 0;

    @Column(name = "solved_count")
    private Integer solvedCount = 0;

    @Column(name = "last_submission_time")
    private LocalDateTime lastSubmissionTime;

    public LeaderboardEntry() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }

    public Integer getScore() { return score; }
    public void setScore(Integer score) { this.score = score; }

    public Integer getSolvedCount() { return solvedCount; }
    public void setSolvedCount(Integer solvedCount) { this.solvedCount = solvedCount; }

    public LocalDateTime getLastSubmissionTime() { return lastSubmissionTime; }
    public void setLastSubmissionTime(LocalDateTime lastSubmissionTime) { this.lastSubmissionTime = lastSubmissionTime; }
}
