package com.codexo.controller;

import com.codexo.dto.ContestDto;
import com.codexo.service.ContestService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/contests")
@CrossOrigin(origins = "*") 
public class ContestController {

    private final ContestService contestService;

    public ContestController(ContestService contestService) {
        this.contestService = contestService;
    }

    @PostMapping
    public ResponseEntity<ContestDto.Response> createContest(@Valid @RequestBody ContestDto.CreateRequest request, Authentication auth) {
        return ResponseEntity.ok(contestService.createContest(request, auth.getName()));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ContestDto.Response> updateContest(
            @PathVariable Long id,
            @Valid @RequestBody ContestDto.CreateRequest request, 
            Authentication auth) {
        return ResponseEntity.ok(contestService.updateContest(id, request, auth.getName()));
    }

    @GetMapping
    public ResponseEntity<List<ContestDto.Response>> getAllContests(Authentication auth) {
        return ResponseEntity.ok(contestService.getAllContestsForUser(auth.getName()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ContestDto.Response> getContestById(@PathVariable Long id, Authentication auth) {
        return ResponseEntity.ok(contestService.getContestById(id, auth.getName()));
    }

    @GetMapping("/{id}/leaderboard")
    public ResponseEntity<List<ContestDto.LeaderboardEntry>> getContestLeaderboard(@PathVariable Long id, Authentication auth) {
        return ResponseEntity.ok(contestService.getContestLeaderboard(id, auth.getName()));
    }

    // UPDATED endpoint mapping to take the password string for private lobbies
    @PostMapping("/{id}/join")
    public ResponseEntity<Boolean> joinLobby(@PathVariable Long id, @RequestParam(required = false) String password, Authentication auth) {
        return ResponseEntity.ok(contestService.joinLobby(id, password, auth.getName()));
    }

    @PostMapping("/{id}/complete")
    public ResponseEntity<Void> completeContest(@PathVariable Long id, Authentication auth) {
        contestService.markContestAsCompleted(id, auth.getName());
        return ResponseEntity.ok().build();
    }

    @PostMapping("/{id}/warning")
    public ResponseEntity<ContestDto.WarningResponse> triggerWarning(@PathVariable Long id, Authentication auth) {
        return ResponseEntity.ok(contestService.recordFullscreenWarning(id, auth.getName()));
    }

    @PostMapping("/{id}/resend-invites")
    public ResponseEntity<Map<String, Integer>> resendInvites(@PathVariable Long id, Authentication auth) {
        int resentCount = contestService.resendInvites(id, auth.getName());
        return ResponseEntity.ok(Map.of("resent", resentCount));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteContest(@PathVariable Long id, Authentication auth) {
        contestService.deleteContest(id, auth.getName());
        return ResponseEntity.noContent().build();
    }
}
