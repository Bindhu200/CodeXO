package com.codexo.controller;

import com.codexo.dto.ChatRequest;
import com.codexo.service.ChatService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/chat")
@CrossOrigin(origins = "*") 
public class ChatController {

    private final ChatService chatService;

    public ChatController(ChatService chatService) {
        this.chatService = chatService;
    }

    @PostMapping("/ask")
    public ResponseEntity<String> askQuestion(@RequestBody ChatRequest request, Authentication authentication) {
        try {
            // Extract details securely from the JWT token
            String identity = authentication.getName(); // Could be email OR username
            boolean isAdmin = authentication.getAuthorities().stream()
                    .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));

            // Process request
            String answer = chatService.processChat(request.getQuestion(), identity, isAdmin);
            
            return ResponseEntity.ok(answer);
        } catch (Exception e) {
            // Return the error as a chat message instead of an HTTP 404/500 crash!
            return ResponseEntity.ok("⚠️ System Diagnostic: " + e.getMessage());
        }
    }
}
