package com.codexo.controller;

import com.codexo.dto.LandingStatsDto;
import com.codexo.dto.LeaderboardEntryDto;
import com.codexo.dto.ProblemDto;
import com.codexo.entity.LeaderboardEntry;
import com.codexo.repository.LeaderboardEntryRepository;
import com.codexo.repository.ProblemRepository;
import com.codexo.repository.SubmissionRepository;
import com.codexo.repository.UserRepository;
import com.codexo.service.ProblemService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/public")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class LandingController {

    private final ProblemRepository problemRepository;
    private final UserRepository userRepository;
    private final SubmissionRepository submissionRepository;
    private final LeaderboardEntryRepository leaderboardEntryRepository;
    private final ProblemService problemService;

    @GetMapping("/stats")
    public ResponseEntity<LandingStatsDto> getPublicStats() {
        LandingStatsDto stats = LandingStatsDto.builder()
                .totalProblems(problemRepository.count())
                .totalUsers(userRepository.count())
                .totalSubmissions(submissionRepository.count())
                .supportedLanguagesCount(4)
                .build();
        return ResponseEntity.ok(stats);
    }

    @GetMapping("/problems")
    public ResponseEntity<List<ProblemDto>> getPublicProblems() {
        return ResponseEntity.ok(problemService.getAllProblems());
    }

    @GetMapping("/leaderboard")
    public ResponseEntity<List<LeaderboardEntryDto>> getPublicLeaderboard() {
        List<LeaderboardEntry> entries = leaderboardEntryRepository.findAllByOrderByTotalScoreDescProblemsSolvedDesc();
        
        List<LeaderboardEntryDto> dtos = entries.stream()
                .map(entry -> {
                    LeaderboardEntryDto dto = new LeaderboardEntryDto();
                    dto.setId(entry.getId());
                    dto.setUsername(entry.getUser() != null ? entry.getUser().getUsername() : "Anonymous");
                    
                    // Try setTotalScore if LeaderboardEntryDto uses totalScore; otherwise cast score
                    dto.setTotalScore(entry.getTotalScore());
                    dto.setProblemsSolved(entry.getProblemsSolved());
                    return dto;
                })
                .collect(Collectors.toList());

        return ResponseEntity.ok(dtos);
    }
}
