package com.codexo.controller;

import com.codexo.dto.SupportTicketDto;
import com.codexo.service.SupportTicketService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/support")
@RequiredArgsConstructor
public class SupportTicketController {

    private final SupportTicketService supportTicketService;

    // Create a new support ticket
    @PostMapping
    public ResponseEntity<SupportTicketDto> createTicket(@RequestBody SupportTicketDto ticketDto) {
        SupportTicketDto createdTicket = supportTicketService.createTicket(ticketDto);
        return new ResponseEntity<>(createdTicket, HttpStatus.CREATED);
    }

    // Get all tickets for a specific user (Dashboard View)
    @GetMapping("/user/{userId}")
    public ResponseEntity<List<SupportTicketDto>> getUserTickets(@PathVariable Long userId) {
        return ResponseEntity.ok(supportTicketService.getTicketsByUserId(userId));
    }

    // --- ADMIN ENDPOINTS BELOW ---

    // Get all tickets across the platform (Admin Dashboard)
    @GetMapping("/admin/all")
    public ResponseEntity<List<SupportTicketDto>> getAllTickets() {
        return ResponseEntity.ok(supportTicketService.getAllTickets());
    }

    // Update ticket status (Admin Only)
    @PutMapping("/admin/{id}/status")
    public ResponseEntity<SupportTicketDto> updateTicketStatus(
            @PathVariable Long id, 
            @RequestParam String status) {
        return ResponseEntity.ok(supportTicketService.updateTicketStatus(id, status));
    }

    // Resolve/close a ticket with a written response (Admin Only)
    @PutMapping("/admin/{id}/resolve")
    public ResponseEntity<SupportTicketDto> resolveTicket(
            @PathVariable Long id,
            @RequestParam String status,
            @RequestParam(required = false) String response) {
        return ResponseEntity.ok(supportTicketService.resolveTicket(id, status, response));
    }

    // Delete a ticket (Admin Only)
    @DeleteMapping("/admin/{id}")
    public ResponseEntity<String> deleteTicket(@PathVariable Long id) {
        supportTicketService.deleteTicket(id);
        return ResponseEntity.ok("Ticket deleted successfully.");
    }
}
