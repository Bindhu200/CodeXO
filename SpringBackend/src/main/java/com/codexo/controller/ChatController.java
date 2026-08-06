package com.codexo.controller;

import com.codexo.dto.ChatRequest;
import com.codexo.service.ChatService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.concurrent.CompletableFuture;

@RestController
@RequestMapping("/api/chat")
public class ChatController {

    private final ChatService chatService;

    public ChatController(ChatService chatService) {
        this.chatService = chatService;
    }

    @PostMapping("/ask")
    public CompletableFuture<ResponseEntity<String>> askQuestion(@RequestBody ChatRequest request, Authentication authentication) {
        try {
            String identity = authentication.getName(); 
            boolean isAdmin = authentication.getAuthorities().stream()
                    .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));

            return chatService.processChat(request.getQuestion(), identity, isAdmin)
                    .thenApply(ResponseEntity::ok)
                    .exceptionally(e -> ResponseEntity.ok("⚠️ System Diagnostic: " + e.getMessage()));
                    
        } catch (Exception e) {
            return CompletableFuture.completedFuture(ResponseEntity.ok("⚠️ System Diagnostic: " + e.getMessage()));
        }
    }
}
