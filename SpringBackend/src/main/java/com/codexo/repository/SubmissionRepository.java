package com.codexo.repository;

import com.codexo.entity.Submission;
import com.codexo.enums.SubmissionStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SubmissionRepository extends JpaRepository<Submission, Long> {

    @Query("""
            SELECT s
            FROM Submission s
            LEFT JOIN FETCH s.problem
            WHERE s.user.id = :userId
            ORDER BY s.submittedAt DESC
            """)
    List<Submission> findByUserIdWithProblems(@Param("userId") Long userId);

    List<Submission> findByUserId(Long userId);

    List<Submission> findByProblemId(Long problemId);

    List<Submission> findByContestIdAndUser_Id(Long contestId, Long userId);

    long countByUserIdAndStatus(Long userId, SubmissionStatus status);

    @Query("""
            SELECT COUNT(DISTINCT s.problem.id)
            FROM Submission s
            WHERE s.user.id = :userId
              AND s.status = :status
              AND s.problem IS NOT NULL
            """)
    long countDistinctSolvedProblemsByUser(@Param("userId") Long userId, @Param("status") SubmissionStatus status);

    @Modifying
    @Query("DELETE FROM Submission s WHERE s.problem.id = :problemId")
    void deleteByProblemId(@Param("problemId") Long problemId);

    @Modifying
    @Query("DELETE FROM Submission s WHERE s.user.id = :userId")
    void deleteByUserId(@Param("userId") Long userId);
    
    @Query("""
            SELECT s.problem.id, 
                   COUNT(s), 
                   SUM(CASE WHEN s.status = com.codexo.enums.SubmissionStatus.ACCEPTED THEN 1 ELSE 0 END)
            FROM Submission s
            WHERE s.problem IS NOT NULL
            GROUP BY s.problem.id
            """)
    List<Object[]> getGlobalProblemStats();

    @Query("""
            SELECT s.problem.id, s.status
            FROM Submission s
            WHERE s.user.id = :userId AND s.problem IS NOT NULL
            """)
    List<Object[]> getUserProblemStatuses(@Param("userId") Long userId);

    @Query(
            value = """
                    WITH user_dates AS (
                        SELECT DISTINCT CAST(submitted_at AS DATE) AS sub_date
                        FROM submissions
                        WHERE user_id = :userId
                    ),
                    date_groups AS (
                        SELECT
                            sub_date,
                            sub_date - CAST(
                                ROW_NUMBER() OVER (ORDER BY sub_date) AS INT
                            ) AS grp
                        FROM user_dates
                    )
                    SELECT COALESCE(COUNT(*), 0)
                    FROM date_groups
                    WHERE grp = (
                        SELECT grp
                        FROM date_groups
                        WHERE sub_date = CURRENT_DATE
                           OR sub_date = CURRENT_DATE - INTERVAL '1 day'
                        ORDER BY sub_date DESC
                        LIMIT 1
                    )
                    """,
            nativeQuery = true
    )
    int calculateCurrentStreak(@Param("userId") Long userId);
}
