package com.web.platform.service;

import com.web.platform.entity.User;
import com.web.platform.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;

@Service
public class UserService {

    private final UserRepository repo;
    private final PasswordEncoder passwordEncoder;

    public UserService(UserRepository repo, PasswordEncoder passwordEncoder) {
        this.repo = repo;
        this.passwordEncoder = passwordEncoder;
    }

    public User register(User user) {
        System.out.println("Received:");
        System.out.println("Name = " + user.getName());
        System.out.println("Email = " + user.getEmail());
        System.out.println("Role = " + user.getRole());
        
        if (user.getPassword() != null && !user.getPassword().startsWith("$2a$")) {
            user.setPassword(passwordEncoder.encode(user.getPassword()));
        }
        if (user.getRole() == null) {
            user.setRole("ROLE_USER");
        }
        if (user.getEnabled() == null) {
            user.setEnabled(true);
        }
        if (user.getScore() == null) {
            user.setScore(0);
        }
        if (user.getSolvedCount() == null) {
            user.setSolvedCount(0);
        }
        if (user.getTotalSubmissions() == null) {
            user.setTotalSubmissions(0);
        }
        return repo.save(user);
    }

    public List<User> getAllUsers() {
        return repo.findAll();
    }

    public Optional<User> getUserById(Long id) {
        return repo.findById(id);
    }

    public User updateUser(Long id, User updatedUser) {
        return repo.findById(id).map(existing -> {
            existing.setName(updatedUser.getName());
            existing.setCollege(updatedUser.getCollege());
            existing.setSkills(updatedUser.getSkills());
            if (updatedUser.getRole() != null) {
                existing.setRole(updatedUser.getRole());
            }
            if (updatedUser.getScore() != null) {
                existing.setScore(updatedUser.getScore());
            }
            if (updatedUser.getSolvedCount() != null) {
                existing.setSolvedCount(updatedUser.getSolvedCount());
            }
            if (updatedUser.getTotalSubmissions() != null) {
                existing.setTotalSubmissions(updatedUser.getTotalSubmissions());
            }
            if (updatedUser.getLastSubmissionTime() != null) {
                existing.setLastSubmissionTime(updatedUser.getLastSubmissionTime());
            }
            return repo.save(existing);
        }).orElseThrow(() -> new RuntimeException("User not found with id " + id));
    }

    public void deleteUser(Long id) {
        repo.deleteById(id);
    }

    public User toggleUserStatus(Long id) {
        return repo.findById(id).map(user -> {
            user.setEnabled(user.getEnabled() == null || !user.getEnabled());
            return repo.save(user);
        }).orElseThrow(() -> new RuntimeException("User not found with id " + id));
    }
}