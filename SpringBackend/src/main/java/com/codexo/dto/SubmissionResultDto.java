package com.codexo.dto;

import com.codexo.enums.SubmissionStatus;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class SubmissionResultDto {
    private Long id;
    private Long submissionId;
    private Long testCaseId;
    private SubmissionStatus status;
    private Long executionTimeMs; 
    private Long memoryUsedBytes;  
    private String errorMessage;
    private String input;
    private String expected;
    private String actual;
}
