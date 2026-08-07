package com.codexo.dto;

import lombok.*;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CourseAttemptDto {
    private Long id;
    private Long userId;
    private String username;
    private String userEmail;
    private Long courseId;
    private String courseTitle;
    private String courseSkill;
    private Double scorePercent;
    private Integer correctCount;
    private Integer totalQuestions;
    private boolean passed;
    private LocalDateTime attemptedAt;
}
