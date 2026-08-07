package com.codexo.controller;

import com.codexo.entity.User;
import com.codexo.repository.UserRepository;
import com.codexo.dto.StatsDto;
import com.codexo.entity.Submission;
import com.codexo.enums.SubmissionStatus;
import com.codexo.repository.SubmissionRepository;
import com.codexo.service.UserService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Objects;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private final SubmissionRepository submissionRepository;
    private final UserRepository userRepository;

    public DashboardController(SubmissionRepository submissionRepository, UserRepository userRepository) {
        this.submissionRepository = submissionRepository;
        this.userRepository = userRepository;
    }

    @GetMapping("/stats")
    public ResponseEntity<StatsDto> getWorkspaceStats(Authentication authentication) {

        String currentUsername = authentication.getName();
        User currentUser = userRepository.findByEmail(currentUsername)
                .orElseGet(() -> userRepository.findByUsername(currentUsername)
                        .orElseThrow(() -> new RuntimeException("Authenticated user profile not found.")));
        Long userId = currentUser.getId();

        List<Submission> userSubmissions = submissionRepository.findByUserId(userId);

        int currentStreak = 0;
        try {
            currentStreak = submissionRepository.calculateCurrentStreak(userId);
        } catch (Exception e) {
            System.err.println("Error running native streak query: " + e.getMessage());
        }

        if (userSubmissions.isEmpty()) {
            return ResponseEntity.ok(new StatsDto(0, "Solve your first challenge to initialize your streak!", 0L, 0.0, 0.0));
        }

        long solvedCount = userSubmissions.stream()
                .filter(s -> s.getStatus() != null && ("ACCEPTED".equals(s.getStatus().name()) || s.getStatus() == SubmissionStatus.ACCEPTED))
                .map(s -> s.getProblem() != null ? s.getProblem().getId() : null)
                .filter(Objects::nonNull)
                .distinct()
                .count();

        List<Submission> acceptedSubmissions = userSubmissions.stream()
                .filter(s -> s.getStatus() != null && ("ACCEPTED".equals(s.getStatus().name()) || s.getStatus() == SubmissionStatus.ACCEPTED))
                .toList();

        double avgTime = acceptedSubmissions.stream()
                .mapToDouble(s -> s.getExecutionTime() != null ? s.getExecutionTime() : 0.0)
                .average()
                .orElse(0.0);

        double avgMemory = acceptedSubmissions.stream()
                .mapToDouble(s -> s.getMemoryUsed() != null ? s.getMemoryUsed() : 0.0)
                .average()
                .orElse(0.0);

        String objective = "You have accepted solutions for " + solvedCount + " unique challenge(s).";

        return ResponseEntity.ok(new StatsDto(currentStreak, objective, solvedCount, avgTime, avgMemory));
    }
}
