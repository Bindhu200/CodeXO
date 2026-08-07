package com.codexo.repository;

import com.codexo.entity.SubmissionResult;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SubmissionResultRepository extends JpaRepository<SubmissionResult, Long> {
    List<SubmissionResult> findBySubmissionId(Long submissionId);

    @Modifying
    @Query("DELETE FROM SubmissionResult sr WHERE sr.submission.id IN (SELECT s.id FROM Submission s WHERE s.problem.id = :problemId)")
    void deleteBySubmissionProblemId(@Param("problemId") Long problemId);

    @Modifying
    @Query("DELETE FROM SubmissionResult sr WHERE sr.submission.id IN (SELECT s.id FROM Submission s WHERE s.user.id = :userId)")
    void deleteBySubmissionUserId(@Param("userId") Long userId);
}