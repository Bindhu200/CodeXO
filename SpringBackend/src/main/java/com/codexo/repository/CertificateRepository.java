package com.codexo.repository;

import com.codexo.entity.Certificate;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CertificateRepository extends JpaRepository<Certificate, Long> {
    List<Certificate> findByUserIdOrderByIssuedAtDesc(Long userId);
    Optional<Certificate> findByCertificateHash(String certificateHash);
    boolean existsByUserIdAndMilestoneType(Long userId, String milestoneType);

    @Modifying
    @Query("DELETE FROM Certificate c WHERE c.user.id = :userId")
    void deleteByUserId(@Param("userId") Long userId);
}
