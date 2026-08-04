package com.codexo.repository;

import com.codexo.entity.User;
import com.codexo.enums.Role;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    
    Optional<User> findByUsername(String username);
    
    Optional<User> findByEmail(String email);
    
    Boolean existsByUsername(String username);
    
    Boolean existsByEmail(String email);

    List<User> findByRole(Role role);

    @Query(value = """
        SELECT u.username, COUNT(DISTINCT s.problem_id) as solvedCount 
        FROM users u 
        LEFT JOIN submissions s ON u.id = s.user_id AND s.status = 'ACCEPTED' 
        WHERE u.role = 'USER'
        GROUP BY u.id, u.username 
        ORDER BY solvedCount DESC
        """, nativeQuery = true)
    List<Object[]> getUserLeaderboardMetrics();
}
