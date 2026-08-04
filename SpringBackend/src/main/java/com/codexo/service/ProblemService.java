package com.codexo.service;

import com.codexo.dto.ProblemDto;
import java.util.List;

public interface ProblemService {
    List<ProblemDto> getAllProblems();
    List<ProblemDto> getProblemsByTopic(String topic);
    ProblemDto getProblemById(Long id);
    ProblemDto createProblem(ProblemDto problemDto);
    ProblemDto updateProblem(Long id, ProblemDto problemDto);
    void deleteProblem(Long id);
}
