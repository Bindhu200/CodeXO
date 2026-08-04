package com.codexo.dto;

import com.codexo.enums.Difficulty;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ProblemDto {

    private Long id;

    @NotBlank(message = "Title is required")
    private String title;

    @NotBlank(message = "Description is required")
    private String description;

    @NotNull(message = "Difficulty is required")
    private Difficulty difficulty;

    @NotBlank(message = "Topic is required")
    private String topic;

    private String starterCodeJava;
    private String starterCodeCpp;
    private String starterCodePython;
    private String starterCodeJavaScript;

    private Double timeLimit;
    private Double memoryLimit;

    private String constraints;
    private String inputFormat;
    private String outputFormat;
    private String editorial;
    private String hint;
    private String sampleInput;
    private String sampleOutput;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    private List<TestCaseDto> testCases;
}
