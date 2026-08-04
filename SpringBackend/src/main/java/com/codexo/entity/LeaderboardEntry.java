package com.codexo.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "leaderboard_entries")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class LeaderboardEntry {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    @Builder.Default
    @Column(name = "problems_solved", nullable = false)
    private Integer problemsSolved = 0;

    @Builder.Default
    @Column(name = "easy_solved", nullable = false)
    private Integer easySolved = 0;

    @Builder.Default
    @Column(name = "medium_solved", nullable = false)
    private Integer mediumSolved = 0;

    @Builder.Default
    @Column(name = "hard_solved", nullable = false)
    private Integer hardSolved = 0;

    @Builder.Default
    @Column(name = "acceptance_rate", nullable = false)
    private Double acceptanceRate = 0.0;

    @Builder.Default
    @Column(name = "total_score", nullable = false)
    private Double totalScore = 0.0;

    @Builder.Default
    @Column(name = "current_rank", nullable = false)
    private Integer currentRank = 0;

    @Builder.Default
    @Column(name = "most_used_language")
    private String mostUsedLanguage = "N/A";

    @Builder.Default
    @Column(name = "avg_execution_time", nullable = false)
    private Double avgExecutionTime = 0.0;

    @Builder.Default
    @Column(name = "avg_memory_used", nullable = false)
    private Double avgMemoryUsed = 0.0;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        updatedAt = LocalDateTime.now();
        if (problemsSolved == null) problemsSolved = 0;
        if (easySolved == null) easySolved = 0;
        if (mediumSolved == null) mediumSolved = 0;
        if (hardSolved == null) hardSolved = 0;
        if (acceptanceRate == null) acceptanceRate = 0.0;
        if (totalScore == null) totalScore = 0.0;
        if (currentRank == null) currentRank = 0;
        if (avgExecutionTime == null) avgExecutionTime = 0.0;
        if (avgMemoryUsed == null) avgMemoryUsed = 0.0;
        if (mostUsedLanguage == null) mostUsedLanguage = "N/A";
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}
