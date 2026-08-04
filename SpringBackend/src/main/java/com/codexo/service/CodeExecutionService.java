package com.codexo.service;

import java.util.Map;

public interface CodeExecutionService {

    Map<String, Object> execute(
            String code,
            String language,
            String input,
            Double timeLimit,
            Double memoryLimit
    );

    Map<String, Object> executeDynamic(
            String code,
            String language,
            String input,
            Double timeLimit,
            Double memoryLimit
    );
}
