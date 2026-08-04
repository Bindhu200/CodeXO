package com.codexo.service;

import com.codexo.dto.SubmissionResultDto;
import java.util.List;

public interface SubmissionResultService {
    List<SubmissionResultDto> getResultsBySubmissionId(Long submissionId);
    SubmissionResultDto createSubmissionResult(SubmissionResultDto resultDto);
}