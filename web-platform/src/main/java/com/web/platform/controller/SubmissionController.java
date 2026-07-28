package com.web.platform.controller;

import com.web.platform.dto.SubmissionRequest;
import com.web.platform.dto.RunRequest;
import com.web.platform.dto.RunResponse;
import com.web.platform.entity.Submission;
import com.web.platform.service.SubmissionService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/submissions")
@CrossOrigin(origins = "*")
public class SubmissionController {

    private final SubmissionService submissionService;

    public SubmissionController(SubmissionService submissionService) {
        this.submissionService = submissionService;
    }

    @GetMapping
    public List<Submission> getAllSubmissions() {
        return submissionService.getAllSubmissions();
    }

    @GetMapping("/user/{userId}")
    public List<Submission> getSubmissionsByUserId(@PathVariable Long userId) {
        return submissionService.getSubmissionsByUserId(userId);
    }

    @PostMapping
    public ResponseEntity<Submission> submit(@RequestBody SubmissionRequest request) {
        try {
            Submission submission = submissionService.submit(
                    request.getUserId(),
                    request.getProblemId(),
                    request.getLanguage(),
                    request.getCode()
            );
            return ResponseEntity.ok(submission);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @PostMapping("/run")
    public ResponseEntity<RunResponse> runCode(@RequestBody RunRequest request) {
        try {
            RunResponse response = submissionService.runCode(request);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().build();
        }
    }
}
