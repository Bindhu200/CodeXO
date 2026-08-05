package com.codexo.controller;

import com.codexo.dto.SubmissionResultDto;
import com.codexo.service.SubmissionResultService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/submission-results")
public class SubmissionResultController {

    private final SubmissionResultService resultService;

    public SubmissionResultController(SubmissionResultService resultService) {
        this.resultService = resultService;
    }

    @GetMapping("/submission/{submissionId}")
    public ResponseEntity<List<SubmissionResultDto>> getResultsBySubmission(@PathVariable Long submissionId) {
        return ResponseEntity.ok(resultService.getResultsBySubmissionId(submissionId));
    }

    @PostMapping
    @PreAuthorize("hasAnyAuthority('ROLE_ADMIN', 'ADMIN')") 
    public ResponseEntity<SubmissionResultDto> createResult(@Valid @RequestBody SubmissionResultDto resultDto) {
        return new ResponseEntity<>(resultService.createSubmissionResult(resultDto), HttpStatus.CREATED);
    }
}
