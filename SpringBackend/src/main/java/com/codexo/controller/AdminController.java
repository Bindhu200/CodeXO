package com.codexo.controller;

import com.codexo.dto.ProblemDto;
import com.codexo.dto.UserDto;
import com.codexo.entity.Problem;
import com.codexo.entity.User;
import com.codexo.enums.Role;
import com.codexo.repository.ProblemRepository;
import com.codexo.repository.UserRepository;
import com.codexo.repository.SubmissionRepository;
import com.codexo.repository.TestCaseRepository;
import com.codexo.service.UserService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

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
        long totalUsers = userRepository.count();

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

    @GetMapping("/problems")
    public ResponseEntity<List<Problem>> getAllAdminProblems() {
        return ResponseEntity.ok(problemRepository.findAll());
    }

    @GetMapping("/users")
    public ResponseEntity<List<UserDto>> getAllRegisteredConsumers() {
        return ResponseEntity.ok(userService.getAllUsers());
    }

    // --- NEW ADMIN CAPABILITIES ---
    @PutMapping("/users/{id}/role")
    public ResponseEntity<?> changeUserRole(@PathVariable Long id, @RequestParam Role role) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found"));
        user.setRole(role);
        userRepository.save(user);
        return ResponseEntity.ok("Role successfully updated to " + role);
    }

    @GetMapping("/host-requests")
    public ResponseEntity<List<User>> getPendingHostRequests() {
        // Return users who have submitted org details but are not verified yet
        List<User> pendingRequests = userRepository.findAll().stream()
                .filter(u -> u.getOrganizationDetails() != null && !u.isHostVerified())
                .collect(Collectors.toList());
        return ResponseEntity.ok(pendingRequests);
    }

    @PostMapping("/users/{id}/verify-host")
    public ResponseEntity<?> verifyHostAccount(@PathVariable Long id, @RequestParam boolean approve) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        user.setHostVerified(approve);
        if (!approve) {
            // Clear the application if rejected so they can apply again if needed
            user.setOrganizationDetails(null); 
        }
        userRepository.save(user);
        
        return ResponseEntity.ok(approve ? "User verified as host." : "Host request rejected and cleared.");
    }
    // ------------------------------

    @PutMapping("/users/{id}")
    public ResponseEntity<?> updateUserStandard(@PathVariable Long id, @RequestBody @Valid UserDto userDto) {
        UserDto updatedUser = userService.updateUser(id, userDto);
        return ResponseEntity.ok(updatedUser);
    }

    @DeleteMapping("/users/{id}")
    @Transactional
    public ResponseEntity<?> deleteUserStandard(@PathVariable Long id) {
        userService.deleteUser(id);
        return ResponseEntity.ok("User profile removed from system context.");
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