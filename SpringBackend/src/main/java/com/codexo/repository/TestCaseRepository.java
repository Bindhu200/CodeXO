package com.codexo.repository;

import com.codexo.entity.TestCase;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TestCaseRepository extends JpaRepository<TestCase, Long> {
    List<TestCase> findByProblemId(Long problemId);

    @Modifying
    @Query("DELETE FROM TestCase t WHERE t.problem.id = :problemId")
    void deleteByProblemId(@Param("problemId") Long problemId);
}
