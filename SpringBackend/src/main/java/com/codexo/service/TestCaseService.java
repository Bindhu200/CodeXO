package com.codexo.service;

import com.codexo.dto.TestCaseDto;
import java.util.List;

public interface TestCaseService {
    List<TestCaseDto> getAllTestCases();
    List<TestCaseDto> getTestCasesByProblemId(Long problemId);
    TestCaseDto getTestCaseById(Long id);
    TestCaseDto createTestCase(TestCaseDto testCaseDto);
    TestCaseDto updateTestCase(Long id, TestCaseDto testCaseDto);
    void deleteTestCase(Long id);
}
