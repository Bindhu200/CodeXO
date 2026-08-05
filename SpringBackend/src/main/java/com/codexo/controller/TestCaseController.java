package com.codexo.controller;

import com.codexo.dto.TestCaseDto;
import com.codexo.service.TestCaseService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/testcases")
public class TestCaseController {

    private final TestCaseService testCaseService;

    public TestCaseController(TestCaseService testCaseService) {
        this.testCaseService = testCaseService;
    }

    @GetMapping
    public ResponseEntity<List<TestCaseDto>> getAllTestCases() {
        return ResponseEntity.ok(testCaseService.getAllTestCases());
    }

    @GetMapping("/problem/{problemId}")
    public ResponseEntity<List<TestCaseDto>> getTestCasesByProblem(@PathVariable Long problemId) {
        return ResponseEntity.ok(testCaseService.getTestCasesByProblemId(problemId));
    }

    @GetMapping("/{id}")
    public ResponseEntity<TestCaseDto> getTestCase(@PathVariable Long id) {
        return ResponseEntity.ok(testCaseService.getTestCaseById(id));
    }

    @PostMapping
    @PreAuthorize("hasAnyAuthority('ROLE_ADMIN', 'ADMIN')") 
    public ResponseEntity<TestCaseDto> addTestCase(@Valid @RequestBody TestCaseDto testCaseDto) {
        return new ResponseEntity<>(testCaseService.createTestCase(testCaseDto), HttpStatus.CREATED);
    }

    @PostMapping("/problem/{problemId}")
    @PreAuthorize("hasAnyAuthority('ROLE_ADMIN', 'ADMIN')") 
    public ResponseEntity<TestCaseDto> addTestCaseToProblem(@PathVariable Long problemId, @Valid @RequestBody TestCaseDto testCaseDto) {
        testCaseDto.setProblemId(problemId);
        return new ResponseEntity<>(testCaseService.createTestCase(testCaseDto), HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyAuthority('ROLE_ADMIN', 'ADMIN')") 
    public ResponseEntity<TestCaseDto> updateTestCase(@PathVariable Long id, @Valid @RequestBody TestCaseDto testCaseDto) {
        return ResponseEntity.ok(testCaseService.updateTestCase(id, testCaseDto));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyAuthority('ROLE_ADMIN', 'ADMIN')") 
    public ResponseEntity<Void> deleteTestCase(@PathVariable Long id) {
        testCaseService.deleteTestCase(id);
        return ResponseEntity.noContent().build();
    }
}
