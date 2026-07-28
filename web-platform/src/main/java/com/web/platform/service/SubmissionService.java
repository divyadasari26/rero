package com.web.platform.service;

import com.web.platform.entity.*;
import com.web.platform.exception.RateLimitExceededException;
import com.web.platform.repository.*;
import com.web.platform.dto.RunRequest;
import com.web.platform.dto.RunResponse;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class SubmissionService {

    private final SubmissionRepository submissionRepository;
    private final UserRepository userRepository;
    private final ProblemRepository problemRepository;
    private final LeaderboardEntryRepository leaderboardEntryRepository;
    private final DockerSandboxService dockerSandboxService;

    public SubmissionService(SubmissionRepository submissionRepository,
                             UserRepository userRepository,
                             ProblemRepository problemRepository,
                             LeaderboardEntryRepository leaderboardEntryRepository,
                             DockerSandboxService dockerSandboxService) {
        this.submissionRepository = submissionRepository;
        this.userRepository = userRepository;
        this.problemRepository = problemRepository;
        this.leaderboardEntryRepository = leaderboardEntryRepository;
        this.dockerSandboxService = dockerSandboxService;
    }

    public List<Submission> getAllSubmissions() {
        return submissionRepository.findAll();
    }

    public List<Submission> getSubmissionsByUserId(Long userId) {
        return submissionRepository.findByUserIdOrderBySubmissionTimeDesc(userId);
    }

    public Submission submit(Long userId, Long problemId, String language, String code) {
        // 1. Check Rate Limit: max 5 submissions per problem per minute per user
        LocalDateTime oneMinuteAgo = LocalDateTime.now().minusMinutes(1);
        long recentCount = submissionRepository.countByUserIdAndProblemIdAndSubmissionTimeAfter(userId, problemId, oneMinuteAgo);
        if (recentCount >= 5) {
            throw new RateLimitExceededException("Rate limit exceeded. Max 5 submissions per problem per minute.");
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        Problem problem = problemRepository.findById(problemId)
                .orElseThrow(() -> new RuntimeException("Problem not found"));

        // 2. Check if already solved to avoid double scoring
        boolean alreadySolved = submissionRepository.existsByUserIdAndProblemIdAndStatus(userId, problemId, Status.ACCEPTED);

        // 3. Create persistent Submission entry
        Submission submission = new Submission();
        submission.setUser(user);
        submission.setProblem(problem);
        submission.setProblemName(problem.getTitle());
        submission.setLanguage(language);
        submission.setSubmissionTime(LocalDateTime.now());
        submission.setStatus(Status.PENDING);
        submission.setCode(code);

        submission = submissionRepository.save(submission);

        // 4. Run through Sandboxed Docker execution
        submission = dockerSandboxService.execute(submission);

        // Increment total submissions and update last active time
        user.setTotalSubmissions((user.getTotalSubmissions() != null ? user.getTotalSubmissions() : 0) + 1);
        user.setLastSubmissionTime(LocalDateTime.now());

        // 5. Update user score & leaderboard on SUCCESS
        if (submission.getStatus() == Status.ACCEPTED && !alreadySolved) {
            int points = 10;
            if (problem.getDifficulty() == Difficulty.MEDIUM) {
                points = 20;
            } else if (problem.getDifficulty() == Difficulty.HARD) {
                points = 30;
            }
            user.setScore(user.getScore() + points);
            user.setSolvedCount(user.getSolvedCount() + 1);

            // Record language used to solve problem
            String lang = submission.getLanguage();
            if (lang != null) {
                String cleanLang = lang;
                if ("CPP".equalsIgnoreCase(lang) || "C++".equalsIgnoreCase(lang)) cleanLang = "C++";
                else if ("PYTHON".equalsIgnoreCase(lang)) cleanLang = "Python";
                else if ("JAVA".equalsIgnoreCase(lang)) cleanLang = "Java";
                else if ("C".equalsIgnoreCase(lang)) cleanLang = "C";

                String currentSkills = user.getSkills();
                if (currentSkills == null || currentSkills.isBlank()) {
                    user.setSkills(cleanLang);
                } else if (!currentSkills.toLowerCase().contains(cleanLang.toLowerCase())) {
                    user.setSkills(currentSkills + ", " + cleanLang);
                }
            }

            // Update/Create LeaderboardEntry
            LeaderboardEntry entry = leaderboardEntryRepository.findByUserId(user.getId())
                    .orElseGet(() -> {
                        LeaderboardEntry newEntry = new LeaderboardEntry();
                        newEntry.setUser(user);
                        return newEntry;
                    });
            entry.setScore(user.getScore());
            entry.setSolvedCount(user.getSolvedCount());
            entry.setLastSubmissionTime(user.getLastSubmissionTime());
            leaderboardEntryRepository.save(entry);
        }
        
        userRepository.save(user);

        return submission;
    }

    public RunResponse runCode(RunRequest request) {
        return dockerSandboxService.runCode(request);
    }
}
