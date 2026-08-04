package com.codexo.entity;

import com.codexo.enums.Language;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;

import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "contest_problems")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ContestProblem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "contest_id", nullable = false)
    @JsonIgnore
    private Contest contest;

    private String customId;
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;
    
    @Column(columnDefinition = "TEXT")
    private String constraints;

    @Column(columnDefinition = "TEXT")
    private String starterCodeJava;

    @Column(columnDefinition = "TEXT")
    private String starterCodeCpp;

    @Column(columnDefinition = "TEXT")
    private String starterCodePython;

    @Column(columnDefinition = "TEXT")
    private String starterCodeJavaScript;
    
    private String difficulty;
    private String topic;

    @Builder.Default
    @Column(name = "problem_order", nullable = false)
    private Integer problemOrder = 0;

    @Builder.Default
    @Column(name = "total_points", nullable = false)
    private Integer totalPoints = 100;

    @Builder.Default
    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "contest_problem_languages", joinColumns = @JoinColumn(name = "problem_id"))
    @Column(name = "language")
    @Enumerated(EnumType.STRING)
    private List<Language> allowedLanguages = new ArrayList<>();

    @Builder.Default
    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "contest_problem_testcases", joinColumns = @JoinColumn(name = "problem_id"))
    private List<ContestTestCase> testCases = new ArrayList<>();

    @Embeddable
    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class ContestTestCase {
        @Column(columnDefinition = "TEXT")
        private String input;

        @Column(columnDefinition = "TEXT")
        private String expectedOutput;

        private boolean hidden;
    }
}
