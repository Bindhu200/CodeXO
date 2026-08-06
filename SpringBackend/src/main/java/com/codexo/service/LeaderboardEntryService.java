package com.codexo.service;

import com.codexo.dto.LeaderboardEntryDto;
import java.util.List;

public interface LeaderboardEntryService {
    List<LeaderboardEntryDto> getGlobalLeaderboard(String sortBy);
    LeaderboardEntryDto getUserRank(Long userId);
    void updatePlayerStats(Long userId, boolean isSuccessfulSubmission, double problemScore);
}
