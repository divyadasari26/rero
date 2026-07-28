package com.web.platform.controller;

import com.web.platform.entity.User;
import com.web.platform.service.UserService;
import com.web.platform.service.ProblemService;
import com.web.platform.service.SubmissionService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = "*")
public class AdminController {

    private final UserService userService;
    private final ProblemService problemService;
    private final SubmissionService submissionService;

    public AdminController(UserService userService,
                           ProblemService problemService,
                           SubmissionService submissionService) {
        this.userService = userService;
        this.problemService = problemService;
        this.submissionService = submissionService;
    }

    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getDashboardStats() {
        Map<String, Object> stats = new HashMap<>();
        long totalUsers = userService.getAllUsers().size();
        long totalProblems = problemService.getAllProblems().size();
        long totalSubmissions = submissionService.getAllSubmissions().size();
        long activeUsers = Math.max(1, (long) (totalUsers * 0.4)); // Mock 40% active users

        stats.put("totalUsers", totalUsers);
        stats.put("totalProblems", totalProblems);
        stats.put("totalSubmissions", totalSubmissions);
        stats.put("activeUsers", activeUsers);
        return ResponseEntity.ok(stats);
    }

    @GetMapping("/users")
    public List<User> getAllUsers() {
        return userService.getAllUsers();
    }

    @GetMapping("/users/{id}")
    public ResponseEntity<User> getUserById(@PathVariable Long id) {
        return userService.getUserById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/users/{id}")
    public ResponseEntity<User> updateUser(@PathVariable Long id, @RequestBody User user) {
        try {
            return ResponseEntity.ok(userService.updateUser(id, user));
        } catch (Exception e) {
            return ResponseEntity.notFound().build();
        }
    }

    @DeleteMapping("/users/{id}")
    public ResponseEntity<Void> deleteUser(@PathVariable Long id) {
        try {
            userService.deleteUser(id);
            return ResponseEntity.noContent().build();
        } catch (Exception e) {
            return ResponseEntity.notFound().build();
        }
    }

    @PutMapping("/users/{id}/toggle")
    public ResponseEntity<User> toggleUserStatus(@PathVariable Long id) {
        try {
            return ResponseEntity.ok(userService.toggleUserStatus(id));
        } catch (Exception e) {
            return ResponseEntity.notFound().build();
        }
    }
}
