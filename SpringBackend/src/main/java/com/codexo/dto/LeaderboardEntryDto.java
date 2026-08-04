package com.codexo.dto;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class LeaderboardEntryDto {

    private Long id;

    @NotNull(message = "User ID is required")
    private Long userId;

    private String username;
    private Integer problemsSolved;
    
    private Integer easySolved;
    private Integer mediumSolved;
    private Integer hardSolved;

    private Double acceptanceRate;
    private Double totalScore;
    private Integer currentRank;

    private String mostUsedLanguage;
    private Double avgExecutionTime; 
    private Double avgMemoryUsed;    

    private LocalDateTime updatedAt;
}
