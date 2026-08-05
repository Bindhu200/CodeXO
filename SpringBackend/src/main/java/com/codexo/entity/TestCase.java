package com.codexo.entity;

import com.fasterxml.jackson.annotation.JsonBackReference;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(
    name = "test_cases",
    indexes = {
        @Index(name = "idx_testcases_problem_id", columnList = "problem_id")
    }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class TestCase {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "input", nullable = false, columnDefinition = "TEXT")
    private String input;

    @Column(name = "expected_output", nullable = false, columnDefinition = "TEXT")
    private String expectedOutput;

    @Column(name = "hidden", nullable = false)
    private boolean hidden;

    @Column(name = "is_sample", nullable = false)
    private boolean isSample;

    @Column(name = "time_limit", nullable = false)
    private int timeLimit;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "problem_id", nullable = false)
    @JsonBackReference
    private Problem problem;
}
