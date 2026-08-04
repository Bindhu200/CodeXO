package com.codexo.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class StatsDto {
    private int currentStreak;
    private String dailyObjective;
    private long solvedCount;
    private double averageExecutionTime;
    private double averageMemoryUsed;
}
