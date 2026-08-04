package com.codexo.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class TestCaseDto {

    private Long id;

    @NotBlank(message = "Input string is required")
    private String input;

    @NotBlank(message = "Expected output is required")
    private String expectedOutput;

    private boolean hidden;

    private boolean sample;

    @Min(value = 10, message = "Time limit must be at least 10ms")
    private int timeLimit;

    @NotNull(message = "Associated problem ID is required")
    private Long problemId;
}
