package com.codexo.service.impl;

import com.codexo.dto.SubmissionResultDto;
import com.codexo.entity.Submission;
import com.codexo.entity.SubmissionResult;
import com.codexo.entity.TestCase;
import com.codexo.exception.ResourceNotFoundException;
import com.codexo.repository.SubmissionRepository;
import com.codexo.repository.SubmissionResultRepository;
import com.codexo.repository.TestCaseRepository;
import com.codexo.service.SubmissionResultService;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class SubmissionResultServiceImpl implements SubmissionResultService {

    private final SubmissionResultRepository resultRepository;
    private final SubmissionRepository submissionRepository;
    private final TestCaseRepository testCaseRepository;

    public SubmissionResultServiceImpl(SubmissionResultRepository resultRepository,
                                       SubmissionRepository submissionRepository,
                                       TestCaseRepository testCaseRepository) {
        this.resultRepository = resultRepository;
        this.submissionRepository = submissionRepository;
        this.testCaseRepository = testCaseRepository;
    }

    @Override
    public List<SubmissionResultDto> getResultsBySubmissionId(Long submissionId) {
        return resultRepository.findBySubmissionId(submissionId).stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Override
    public SubmissionResultDto createSubmissionResult(SubmissionResultDto resultDto) {
        Submission submission = submissionRepository.findById(resultDto.getSubmissionId())
                .orElseThrow(() -> new ResourceNotFoundException("Submission not found with id: " + resultDto.getSubmissionId()));

        TestCase testCase = testCaseRepository.findById(resultDto.getTestCaseId())
                .orElseThrow(() -> new ResourceNotFoundException("Test case not found with id: " + resultDto.getTestCaseId()));

        SubmissionResult result = mapToEntity(resultDto, submission, testCase);
        SubmissionResult savedResult = resultRepository.save(result);
        return mapToDto(savedResult);
    }

    private SubmissionResultDto mapToDto(SubmissionResult result) {
        SubmissionResultDto dto = new SubmissionResultDto();
        dto.setId(result.getId());
        dto.setSubmissionId(result.getSubmission().getId());
        dto.setTestCaseId(result.getTestCase().getId());
        dto.setStatus(result.getStatus());
        dto.setExecutionTimeMs(result.getExecutionTimeMs());
        dto.setMemoryUsedBytes(result.getMemoryUsedBytes());
        
        if (result.getTestCase() != null) {
            dto.setInput(result.getTestCase().getInput());
            dto.setExpected(result.getTestCase().getExpectedOutput());
        }
        return dto;
    }

    private SubmissionResult mapToEntity(SubmissionResultDto dto, Submission submission, TestCase testCase) {
        SubmissionResult entity = new SubmissionResult();
        entity.setSubmission(submission);
        entity.setTestCase(testCase);
        entity.setStatus(dto.getStatus());
        entity.setExecutionTimeMs(dto.getExecutionTimeMs());
        entity.setMemoryUsedBytes(dto.getMemoryUsedBytes());
        return entity;
    }
}
