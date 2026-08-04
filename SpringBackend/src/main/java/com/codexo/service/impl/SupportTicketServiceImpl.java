package com.codexo.service.impl;

import com.codexo.dto.SupportTicketDto;
import com.codexo.entity.SupportTicket;
import com.codexo.entity.User;
import com.codexo.exception.ResourceNotFoundException;
import com.codexo.repository.SupportTicketRepository;
import com.codexo.repository.UserRepository;
import com.codexo.service.SupportTicketService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Random;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class SupportTicketServiceImpl implements SupportTicketService {

    private final SupportTicketRepository ticketRepository;
    private final UserRepository userRepository;
    private final Random random = new Random();

    @Override
    public SupportTicketDto createTicket(SupportTicketDto dto) {
        User user = userRepository.findById(dto.getUserId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + dto.getUserId()));

        // Generate a random ticket ID like TKT-4921
        String generatedTicketId = String.format("TKT-%04d", random.nextInt(10000));

        // Fixed the lowercase 'b' in builder()
        SupportTicket ticket = SupportTicket.builder()
                .ticketId(generatedTicketId)
                .user(user)
                .category(dto.getCategory())
                .subject(dto.getSubject())
                .description(dto.getDescription())
                .status("OPEN")
                .build();

        SupportTicket savedTicket = ticketRepository.save(ticket);
        return mapToDto(savedTicket);
    }

    @Override
    public List<SupportTicketDto> getTicketsByUserId(Long userId) {
        return ticketRepository.findAllByUserIdOrderByCreatedAtDesc(userId)
                .stream().map(this::mapToDto).collect(Collectors.toList());
    }

    @Override
    public List<SupportTicketDto> getAllTickets() {
        return ticketRepository.findAllByOrderByCreatedAtDesc()
                .stream().map(this::mapToDto).collect(Collectors.toList());
    }

    @Override
    public SupportTicketDto updateTicketStatus(Long id, String newStatus) {
        SupportTicket ticket = ticketRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Ticket not found with id: " + id));
        
        ticket.setStatus(newStatus.toUpperCase());
        SupportTicket updatedTicket = ticketRepository.save(ticket);
        return mapToDto(updatedTicket);
    }

    @Override
    public SupportTicketDto resolveTicket(Long id, String newStatus, String adminResponse) {
        SupportTicket ticket = ticketRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Ticket not found with id: " + id));

        ticket.setStatus(newStatus.toUpperCase());
        if (adminResponse != null && !adminResponse.isBlank()) {
            ticket.setAdminResponse(adminResponse);
        }
        if ("RESOLVED".equalsIgnoreCase(newStatus) || "CLOSED".equalsIgnoreCase(newStatus)) {
            ticket.setResolvedAt(java.time.LocalDateTime.now());
        }
        SupportTicket updatedTicket = ticketRepository.save(ticket);
        return mapToDto(updatedTicket);
    }

    @Override
    public void deleteTicket(Long id) {
        if (!ticketRepository.existsById(id)) {
            throw new ResourceNotFoundException("Ticket not found with id: " + id);
        }
        ticketRepository.deleteById(id);
    }

    private SupportTicketDto mapToDto(SupportTicket ticket) {
        return SupportTicketDto.builder()
                .id(ticket.getId())
                .ticketId(ticket.getTicketId())
                .userId(ticket.getUser().getId())
                .username(ticket.getUser().getUsername())
                .category(ticket.getCategory())
                .subject(ticket.getSubject())
                .description(ticket.getDescription())
                .status(ticket.getStatus())
                .adminResponse(ticket.getAdminResponse())
                .resolvedAt(ticket.getResolvedAt())
                .createdAt(ticket.getCreatedAt())
                .updatedAt(ticket.getUpdatedAt())
                .build();
    }
}
