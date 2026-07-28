package com.web.platform.entity;

import jakarta.persistence.*;

@Entity
@Table(name="users")
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;

    @Column(unique = true)
    private String email;

    private String password;

    private String role;

    private String college;

    private String skills;

    @Column(columnDefinition = "int default 0")
    private Integer score = 0;

    @Column(columnDefinition = "int default 0")
    private Integer solvedCount = 0;

    @Column(columnDefinition = "boolean default true")
    private Boolean enabled = true;

    @Column(name = "total_submissions", columnDefinition = "int default 0")
    private Integer totalSubmissions = 0;

    @Column(name = "last_submission_time")
    private java.time.LocalDateTime lastSubmissionTime;

    public User() {}

    public User(Long id, String name, String email, String password, String role, String college, String skills, Integer score, Integer solvedCount, Boolean enabled, Integer totalSubmissions, java.time.LocalDateTime lastSubmissionTime) {
        this.id = id;
        this.name = name;
        this.email = email;
        this.password = password;
        this.role = role;
        this.college = college;
        this.skills = skills;
        this.score = score;
        this.solvedCount = solvedCount;
        this.enabled = enabled;
        this.totalSubmissions = totalSubmissions;
        this.lastSubmissionTime = lastSubmissionTime;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }

    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }

    public String getCollege() { return college; }
    public void setCollege(String college) { this.college = college; }

    public String getSkills() { return skills; }
    public void setSkills(String skills) { this.skills = skills; }

    public Integer getScore() { return score; }
    public void setScore(Integer score) { this.score = score; }

    public Integer getSolvedCount() { return solvedCount; }
    public void setSolvedCount(Integer solvedCount) { this.solvedCount = solvedCount; }

    public Boolean getEnabled() { return enabled; }
    public void setEnabled(Boolean enabled) { this.enabled = enabled; }

    public Integer getTotalSubmissions() { return totalSubmissions; }
    public void setTotalSubmissions(Integer totalSubmissions) { this.totalSubmissions = totalSubmissions; }

    public java.time.LocalDateTime getLastSubmissionTime() { return lastSubmissionTime; }
    public void setLastSubmissionTime(java.time.LocalDateTime lastSubmissionTime) { this.lastSubmissionTime = lastSubmissionTime; }
}