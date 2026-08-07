package com.codexo.controller;

import com.codexo.dto.ProblemDto;
import com.codexo.dto.UserDto;
import com.codexo.entity.Problem;
import com.codexo.entity.User;
import com.codexo.enums.Role;
import com.codexo.exception.ResourceNotFoundException;
import com.codexo.repository.ProblemRepository;
import com.codexo.repository.UserRepository;
import com.codexo.repository.SubmissionRepository;
import com.codexo.repository.TestCaseRepository;
import com.codexo.service.UserService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

import com.codexo.repository.SubmissionResultRepository;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasAuthority('ROLE_ADMIN')")
public class AdminController {

    private final ProblemRepository problemRepository;
    private final UserRepository userRepository;
    private final SubmissionRepository submissionRepository;
    private final TestCaseRepository testCaseRepository;
    private final SubmissionResultRepository submissionResultRepository;
    private final UserService userService;

    public AdminController(ProblemRepository problemRepository,
                           UserRepository userRepository,
                           SubmissionRepository submissionRepository,
                           TestCaseRepository testCaseRepository,
                           SubmissionResultRepository submissionResultRepository,
                           UserService userService) {
        this.problemRepository = problemRepository;
        this.userRepository = userRepository;
        this.submissionRepository = submissionRepository;
        this.testCaseRepository = testCaseRepository;
        this.submissionResultRepository = submissionResultRepository;
        this.userService = userService;
    }

    @GetMapping("/metrics")
    @Transactional(readOnly = true)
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
    @Transactional(readOnly = true)
    public ResponseEntity<List<Problem>> getAllAdminProblems() {
        return ResponseEntity.ok(problemRepository.findAll());
    }

    @GetMapping("/users")
    public ResponseEntity<List<UserDto>> getAllRegisteredConsumers() {
        return ResponseEntity.ok(userService.getAllUsers());
    }

    @PutMapping("/users/{id}/role")
    @Transactional
    public ResponseEntity<?> changeUserRole(@PathVariable Long id, @RequestParam Role role) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + id));
        user.setRole(role);
        userRepository.save(user);
        return ResponseEntity.ok("Role successfully updated to " + role);
    }

    @GetMapping("/host-requests")
    @Transactional(readOnly = true)
    public ResponseEntity<List<Map<String, Object>>> getPendingHostRequests() {
        List<Map<String, Object>> pendingRequests = userRepository.findAll().stream()
                .filter(u -> u.getOrganizationDetails() != null 
                         && !u.getOrganizationDetails().isBlank())
                .map(u -> {
                    Map<String, Object> map = new HashMap<>();
                    map.put("id", u.getId());
                    map.put("username", u.getUsername());
                    map.put("email", u.getEmail());
                    map.put("fullName", u.getFullName());
                    map.put("name", u.getFullName());
                    map.put("profilePic", u.getProfilePic());
                    map.put("institution", u.getInstitution());
                    map.put("organization", u.getInstitution());
                    map.put("organizationDetails", u.getOrganizationDetails());
                    map.put("isHostVerified", u.isHostVerified());
                    map.put("hostVerified", u.isHostVerified());
                    map.put("createdAt", u.getCreatedAt());
                    return map;
                })
                .collect(Collectors.toList());
        return ResponseEntity.ok(pendingRequests);
    }

    @PostMapping("/users/{id}/verify-host")
    @Transactional
    public ResponseEntity<?> verifyHostAccount(@PathVariable Long id, @RequestParam boolean approve) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + id));
        
        user.setHostVerified(approve);
        
        userRepository.save(user);
        
        return ResponseEntity.ok(approve ? "Host privileges granted." : "Host access removed.");
    }

    @PutMapping("/users/{id}")
    public ResponseEntity<?> updateUserStandard(@PathVariable Long id, @RequestBody @Valid UserDto userDto) {
        UserDto updatedUser = userService.updateUser(id, userDto);
        return ResponseEntity.ok(updatedUser);
    }

    @DeleteMapping("/users/{id}")
    @Transactional
    public ResponseEntity<Void> deleteUserStandard(@PathVariable Long id) {
        userService.deleteUser(id);
        return ResponseEntity.noContent().build();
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
            return ResponseEntity.notFound().build();
        }
    }

    @DeleteMapping("/problems/{id}")
    @Transactional
    public ResponseEntity<Void> deleteProblemStandard(@PathVariable Long id) {
        if (!problemRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }

        submissionResultRepository.deleteBySubmissionProblemId(id);
        submissionRepository.deleteByProblemId(id);
        testCaseRepository.deleteByProblemId(id);
        problemRepository.deleteById(id);

        return ResponseEntity.noContent().build();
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
