package com.codexo.controller;

import com.codexo.service.CodeExecutionService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/execute")
@CrossOrigin(origins = "*")
public class PlaygroundController {

    private final CodeExecutionService codeExecutionService;

    public PlaygroundController(CodeExecutionService codeExecutionService) {
        this.codeExecutionService = codeExecutionService;
    }

    @PostMapping("/run")
    public ResponseEntity<?> runPlaygroundCode(@RequestBody Map<String, Object> requestBody) {
        if (requestBody.get("language") == null || requestBody.get("code") == null) {
            return ResponseEntity.badRequest().body(Map.of("error", "Missing required payload variables (language or code)."));
        }

        String language = requestBody.get("language").toString();
        String code = requestBody.get("code").toString();
        String input = requestBody.get("input") != null ? requestBody.get("input").toString() : "";

        Double timeLimit = 5.0;
        Double memoryLimit = 256.0;

        try {
            Map<String, Object> executionResult = codeExecutionService.executeDynamic(
                    code,
                    language,
                    input,
                    timeLimit,
                    memoryLimit
            );
            return ResponseEntity.ok(executionResult);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(Map.of("output", "Execution Error: " + e.getMessage(), "status", "ERROR"));
        }
    }
}
