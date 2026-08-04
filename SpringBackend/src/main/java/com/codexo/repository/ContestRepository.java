package com.codexo.repository;

import com.codexo.entity.Contest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ContestRepository extends JpaRepository<Contest, Long> {

    List<Contest> findByHostId(Long hostId);

    @Query("SELECT DISTINCT c FROM Contest c LEFT JOIN c.invitedCandidates ic WHERE c.isPrivate = false OR c.host.id = :userId OR ic.email = :email")
    List<Contest> findAllAccessibleContests(@Param("userId") Long userId, @Param("email") String email);
}
