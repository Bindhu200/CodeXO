package com.codexo.repository;

import com.codexo.entity.LeaderboardEntry;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface LeaderboardEntryRepository extends JpaRepository<LeaderboardEntry, Long> {
    
    List<LeaderboardEntry> findAllByOrderByTotalScoreDescProblemsSolvedDesc();
    
    Optional<LeaderboardEntry> findByUserId(Long userId);
}
