package com.codexo.service.impl;

import com.codexo.dto.TestCaseDto;
import com.codexo.entity.Problem;
import com.codexo.entity.TestCase;
import com.codexo.exception.ResourceNotFoundException;
import com.codexo.repository.ProblemRepository;
import com.codexo.repository.TestCaseRepository;
import com.codexo.service.TestCaseService;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class TestCaseServiceImpl implements TestCaseService {

    private final TestCaseRepository testCaseRepository;
    private final ProblemRepository problemRepository;

    public TestCaseServiceImpl(TestCaseRepository testCaseRepository, ProblemRepository problemRepository) {
        this.testCaseRepository = testCaseRepository;
        this.problemRepository = problemRepository;
    }

    @Override
    public List<TestCaseDto> getAllTestCases() {
        return testCaseRepository.findAll().stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Override
    public List<TestCaseDto> getTestCasesByProblemId(Long problemId) {
        return testCaseRepository.findByProblemId(problemId).stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Override
    public TestCaseDto getTestCaseById(Long id) {
        TestCase testCase = testCaseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Test case not found with id: " + id));
        return mapToDto(testCase);
    }

    @Override
    public TestCaseDto createTestCase(TestCaseDto testCaseDto) {
        Problem problem = problemRepository.findById(testCaseDto.getProblemId())
                .orElseThrow(() -> new ResourceNotFoundException("Problem not found with id: " + testCaseDto.getProblemId()));

        TestCase testCase = mapToEntity(testCaseDto, problem);
        TestCase savedTestCase = testCaseRepository.save(testCase);
        return mapToDto(savedTestCase);
    }

    @Override
    public TestCaseDto updateTestCase(Long id, TestCaseDto testCaseDto) {
        TestCase testCase = testCaseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Test case not found with id: " + id));

        Problem problem = problemRepository.findById(testCaseDto.getProblemId())
                .orElseThrow(() -> new ResourceNotFoundException("Problem not found with id: " + testCaseDto.getProblemId()));

        testCase.setInput(testCaseDto.getInput());
        testCase.setExpectedOutput(testCaseDto.getExpectedOutput());
        testCase.setHidden(testCaseDto.isHidden());
        testCase.setSample(testCaseDto.isSample());
        testCase.setTimeLimit(testCaseDto.getTimeLimit());
        testCase.setProblem(problem);

        TestCase updatedTestCase = testCaseRepository.save(testCase);
        return mapToDto(updatedTestCase);
    }

    @Override
    public void deleteTestCase(Long id) {
        TestCase testCase = testCaseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Test case not found with id: " + id));
        testCaseRepository.delete(testCase);
    }

    private TestCaseDto mapToDto(TestCase testCase) {
        TestCaseDto dto = new TestCaseDto();
        dto.setId(testCase.getId());
        dto.setInput(testCase.getInput());
        dto.setExpectedOutput(testCase.getExpectedOutput());
        dto.setHidden(testCase.isHidden());
        dto.setSample(testCase.isSample());
        dto.setTimeLimit(testCase.getTimeLimit());
        dto.setProblemId(testCase.getProblem().getId());
        return dto;
    }

    private TestCase mapToEntity(TestCaseDto dto, Problem problem) {
        TestCase entity = new TestCase();
        entity.setInput(dto.getInput());
        entity.setExpectedOutput(dto.getExpectedOutput());
        entity.setHidden(dto.isHidden());
        entity.setSample(dto.isSample());
        entity.setTimeLimit(dto.getTimeLimit());
        entity.setProblem(problem);
        return entity;
    }
}
