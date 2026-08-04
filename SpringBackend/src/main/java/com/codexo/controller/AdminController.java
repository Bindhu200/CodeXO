package com.codexo.controller;

import com.codexo.dto.ProblemDto;
import com.codexo.dto.UserDto;
import com.codexo.dto.LeaderboardEntryDto;
import com.codexo.entity.Problem;
import com.codexo.entity.User;
import com.codexo.entity.Submission;
import com.codexo.enums.Role;
import com.codexo.enums.SubmissionStatus;
import com.codexo.repository.ProblemRepository;
import com.codexo.repository.UserRepository;
import com.codexo.repository.SubmissionRepository;
import com.codexo.repository.TestCaseRepository;
import com.codexo.service.UserService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.*;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = "*")
public class AdminController {

    private final ProblemRepository problemRepository;
    private final UserRepository userRepository;
    private final SubmissionRepository submissionRepository;
    private final TestCaseRepository testCaseRepository;
    private final UserService userService;

    public AdminController(ProblemRepository problemRepository,
                           UserRepository userRepository,
                           SubmissionRepository submissionRepository,
                           TestCaseRepository testCaseRepository,
                           UserService userService) {
        this.problemRepository = problemRepository;
        this.userRepository = userRepository;
        this.submissionRepository = submissionRepository;
        this.testCaseRepository = testCaseRepository;
        this.userService = userService;
    }

    @GetMapping("/metrics")
    public ResponseEntity<?> getSystemMetrics() {
        Map<String, Object> metrics = new HashMap<>();

        List<Problem> problems = problemRepository.findAll();
        long totalUsers = userRepository.findAll().stream()
                .filter(u -> u.getRole() != null
                        && (u.getRole() == Role.USER || "USER".equalsIgnoreCase(u.getRole().name())
                        || "ROLE_USER".equalsIgnoreCase(u.getRole().name())))
                .count();

        long easyCount = problems.stream()
                .filter(p -> p.getDifficulty() != null && "EASY".equalsIgnoreCase(p.getDifficulty().name())).count();
        long mediumCount = problems.stream()
                .filter(p -> p.getDifficulty() != null && "MEDIUM".equalsIgnoreCase(p.getDifficulty().name())).count();
        long hardCount = problems.stream()
                .filter(p -> p.getDifficulty() != null && "HARD".equalsIgnoreCase(p.getDifficulty().name())).count();

        metrics.put("totalProblems", problems.size());
        metrics.put("activeUsers", totalUsers);
        metrics.put("easyCount", easyCount);
        metrics.put("mediumCount", mediumCount);
        metrics.put("hardCount", hardCount);

        return ResponseEntity.ok(metrics);
    }

    @GetMapping("/leaderboard")
    public ResponseEntity<List<LeaderboardEntryDto>> getPlatformLeaderboard(
            @RequestParam(defaultValue = "SOLVED") String sortBy) {
        List<User> users = userRepository.findAll().stream()
                .filter(u -> u.getRole() != null
                        && (u.getRole() == Role.USER || "USER".equalsIgnoreCase(u.getRole().name())
                        || "ROLE_USER".equalsIgnoreCase(u.getRole().name())))
                .toList();

        List<LeaderboardEntryDto> leaderboard = new ArrayList<>();

        for (User u : users) {
            List<Submission> userSubmissions = submissionRepository.findByUserId(u.getId());
            if (userSubmissions == null) {
                userSubmissions = Collections.emptyList();
            }

            long totalSubmissions = userSubmissions.size();
            long solvedCount = userSubmissions.stream()
                    .filter(s -> s.getStatus() != null && ("ACCEPTED".equalsIgnoreCase(s.getStatus().name())
                            || s.getStatus() == SubmissionStatus.ACCEPTED))
                    .map(s -> s.getProblem() != null ? s.getProblem().getId() : null)
                    .filter(Objects::nonNull)
                    .distinct()
                    .count();

            long totalAcceptedSubmissions = userSubmissions.stream()
                    .filter(s -> s.getStatus() != null && ("ACCEPTED".equalsIgnoreCase(s.getStatus().name())
                            || s.getStatus() == SubmissionStatus.ACCEPTED))
                    .count();

            double acceptanceRate = totalSubmissions == 0 ? 0.0
                    : ((double) totalAcceptedSubmissions / totalSubmissions) * 100.0;

            double totalScore = (solvedCount * 100.0) + acceptanceRate;

            LeaderboardEntryDto entry = new LeaderboardEntryDto();
            entry.setId(u.getId());
            entry.setUserId(u.getId());
            entry.setUsername(u.getUsername());
            entry.setProblemsSolved((int) solvedCount);
            entry.setAcceptanceRate(acceptanceRate);
            entry.setTotalScore(totalScore);
            entry.setUpdatedAt(LocalDateTime.now());

            leaderboard.add(entry);
        }

        switch (sortBy.toUpperCase()) {
            case "ACCURACY":
                leaderboard.sort(
                        Comparator.comparingDouble(LeaderboardEntryDto::getAcceptanceRate)
                                .reversed()
                                .thenComparing(Comparator.comparingInt(LeaderboardEntryDto::getProblemsSolved).reversed())
                                .thenComparing(Comparator.comparingDouble(LeaderboardEntryDto::getTotalScore).reversed()));
                break;

            case "SOLVED":
            default:
                leaderboard.sort(
                        Comparator.comparingInt(LeaderboardEntryDto::getProblemsSolved)
                                .reversed()
                                .thenComparing(Comparator.comparingDouble(LeaderboardEntryDto::getAcceptanceRate).reversed())
                                .thenComparing(Comparator.comparingDouble(LeaderboardEntryDto::getTotalScore).reversed()));
                break;
        }

        for (int i = 0; i < leaderboard.size(); i++) {
            leaderboard.get(i).setCurrentRank(i + 1);
        }

        return ResponseEntity.ok(leaderboard);
    }

    @GetMapping("/users")
    public ResponseEntity<List<UserDto>> getAllRegisteredConsumers() {
        return ResponseEntity.ok(userService.getAllUsers());
    }

    @PutMapping("/users/{id}")
    public ResponseEntity<?> updateUserStandard(@PathVariable Long id, @RequestBody @Valid UserDto userDto) {
        UserDto updatedUser = userService.updateUser(id, userDto);
        return ResponseEntity.ok(updatedUser);
    }

    @DeleteMapping("/users/{id}")
    @Transactional
    public ResponseEntity<?> deleteUserStandard(@PathVariable Long id) {
        userService.deleteUser(id);
        return ResponseEntity.ok("User registration profile removed from system context.");
    }

    @PostMapping("/problems")
    public ResponseEntity<Problem> createProblemStandard(@RequestBody @Valid ProblemDto problemDto) {
        Problem problem = new Problem();
        mapDtoToProblem(problemDto, problem);
        Problem saved = problemRepository.save(problem);
        return ResponseEntity.ok(saved);
    }

    @PutMapping("/problems/{id}")
    public ResponseEntity<?> updateProblemStandard(@PathVariable Long id, @RequestBody @Valid ProblemDto updatedData) {
        Optional<Problem> problemOptional = problemRepository.findById(id);

        if (problemOptional.isPresent()) {
            Problem problem = problemOptional.get();
            mapDtoToProblem(updatedData, problem);
            
            Problem savedProblem = problemRepository.save(problem);
            return ResponseEntity.ok(savedProblem);
        } else {
            return ResponseEntity.status(404).body("Target challenge entity mismatch.");
        }
    }

    @DeleteMapping("/problems/{id}")
    @Transactional
    public ResponseEntity<?> deleteProblemStandard(@PathVariable Long id) {
        if (!problemRepository.existsById(id)) {
            return ResponseEntity.status(404).body("Problem ID not found.");
        }

        submissionRepository.deleteByProblemId(id);
        testCaseRepository.deleteByProblemId(id);
        problemRepository.deleteById(id);

        return ResponseEntity.ok("Problem deleted successfully.");
    }

    private void mapDtoToProblem(ProblemDto dto, Problem problem) {
        problem.setTitle(dto.getTitle());
        problem.setDescription(dto.getDescription());
        problem.setDifficulty(dto.getDifficulty());
        problem.setTopic(dto.getTopic());
        problem.setStarterCodeJava(dto.getStarterCodeJava());
        problem.setStarterCodeCpp(dto.getStarterCodeCpp());
        problem.setStarterCodePython(dto.getStarterCodePython());
        problem.setStarterCodeJavaScript(dto.getStarterCodeJavaScript());
        problem.setTimeLimit(dto.getTimeLimit());
        problem.setMemoryLimit(dto.getMemoryLimit());
        problem.setConstraints(dto.getConstraints());
        problem.setInputFormat(dto.getInputFormat());
        problem.setOutputFormat(dto.getOutputFormat());
        problem.setSampleInput(dto.getSampleInput());
        problem.setSampleOutput(dto.getSampleOutput());
    }
}
