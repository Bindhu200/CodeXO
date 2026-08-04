package com.codexo.service;

import com.codexo.dto.SupportTicketDto;
import java.util.List;

public interface SupportTicketService {
    SupportTicketDto createTicket(SupportTicketDto dto);
    List<SupportTicketDto> getTicketsByUserId(Long userId);
    List<SupportTicketDto> getAllTickets();
    SupportTicketDto updateTicketStatus(Long id, String newStatus);
    SupportTicketDto resolveTicket(Long id, String newStatus, String adminResponse);
    void deleteTicket(Long id);
}
