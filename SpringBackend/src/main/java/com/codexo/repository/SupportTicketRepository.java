package com.codexo.repository;

import com.codexo.entity.SupportTicket;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface SupportTicketRepository extends JpaRepository<SupportTicket, Long> {
    
    // Finds all tickets for a specific user, sorted by newest first
    List<SupportTicket> findAllByUserIdOrderByCreatedAtDesc(Long userId);
    
    // Finds a ticket by its generated string ID (e.g., TKT-1045)
    Optional<SupportTicket> findByTicketId(String ticketId);
    
    // Finds all tickets across the platform, sorted by newest first (for Admin View)
    List<SupportTicket> findAllByOrderByCreatedAtDesc();
}
