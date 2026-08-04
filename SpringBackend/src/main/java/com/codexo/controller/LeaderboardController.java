package com.codexo.controller;

import com.codexo.dto.LeaderboardEntryDto;
import com.codexo.service.LeaderboardEntryService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/leaderboard")
public class LeaderboardController {

    private final LeaderboardEntryService leaderboardEntryService;

    public LeaderboardController(LeaderboardEntryService leaderboardEntryService) {
        this.leaderboardEntryService = leaderboardEntryService;
    }

    @GetMapping
    public ResponseEntity<List<LeaderboardEntryDto>> getGlobalLeaderboard(
            @RequestParam(required = false, defaultValue = "SOLVED") String sortBy) {
        return ResponseEntity.ok(leaderboardEntryService.getGlobalLeaderboard());
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<LeaderboardEntryDto> getUserRank(@PathVariable Long userId) {
        return ResponseEntity.ok(leaderboardEntryService.getUserRank(userId));
    }
}
