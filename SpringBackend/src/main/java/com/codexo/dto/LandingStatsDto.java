package com.codexo.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class LandingStatsDto {
    private long totalProblems;
    private long totalUsers;
    private long totalSubmissions;
    private int supportedLanguagesCount; // set to 4
}
