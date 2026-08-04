package com.codexo.service;

import com.codexo.dto.SubmissionDto;
import java.util.List;

public interface SubmissionService {
    List<SubmissionDto> getAllSubmissions();
    List<SubmissionDto> getSubmissionsByUserId(Long userId);
    List<SubmissionDto> getSubmissionsByProblemId(Long problemId);
    SubmissionDto getSubmissionById(Long id);
    SubmissionDto createSubmission(SubmissionDto submissionDto);
    void deleteSubmission(Long id);
}
