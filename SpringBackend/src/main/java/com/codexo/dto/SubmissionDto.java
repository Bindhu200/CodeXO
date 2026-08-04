package com.codexo.dto;

import com.codexo.enums.Language;
import com.codexo.enums.SubmissionStatus;
import lombok.*;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SubmissionDto {
    private Long id;
    private Long userId;
    
    // Support for both Library and Custom Problems
    private Object problemId; 
    private Long contestId;
    private Boolean isCustomProblem;
    
    private String problemTitle;
    private Language language;
    private String sourceCode;
    private SubmissionStatus status;
    private Double executionTime;
    private Double memoryUsed;
    private LocalDateTime submittedAt;
    
    // Evaluation Results
    private List<Map<String, Object>> testCases;
}
