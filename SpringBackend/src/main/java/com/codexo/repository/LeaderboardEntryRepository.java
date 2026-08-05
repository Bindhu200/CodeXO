package com.codexo.repository;

import com.codexo.entity.LeaderboardEntry;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface LeaderboardEntryRepository extends JpaRepository<LeaderboardEntry, Long> {
    
    List<LeaderboardEntry> findAllByOrderByTotalScoreDescProblemsSolvedDesc();
    
    @Query("SELECT l FROM LeaderboardEntry l WHERE l.user.id = :userId")
    Optional<LeaderboardEntry> findByUserId(@Param("userId") Long userId);
}
