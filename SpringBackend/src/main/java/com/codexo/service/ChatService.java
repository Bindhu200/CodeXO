package com.codexo.service;

import com.codexo.entity.User;
import com.codexo.repository.SubmissionRepository;
import com.codexo.repository.UserRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.HttpServerErrorException;
import org.springframework.web.client.RestTemplate;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.CompletableFuture;

@Service
public class ChatService {

    private static final Logger log = LoggerFactory.getLogger(ChatService.class);

    @Value("${gemini.api.key}")
    private String geminiApiKey;

    private final UserRepository userRepository;
    private final SubmissionRepository submissionRepository;
    private final RestTemplate restTemplate;

    private static final String[] MODEL_FALLBACK_CHAIN = {
        "gemini-3.6-flash",
        "gemini-flash-latest",
        "gemini-3.1-flash-lite",
        "gemini-2.0-flash-lite"
    };
	
    public ChatService(UserRepository userRepository, SubmissionRepository submissionRepository) {
        this.userRepository = userRepository;
        this.submissionRepository = submissionRepository;
        this.restTemplate = new RestTemplate();
    }

    @Async
    public CompletableFuture<String> processChat(String question, String username, boolean isAdmin) {
        try {
            String systemPrompt = "You are the CodeXO AI Assistant. " +
                    "Only answer questions based strictly on the context provided below. " +
                    "If the context does not contain the answer, say 'I do not have access to that data.' " +
                    "Keep answers concise, helpful, and formatted in plain text.\n\n";

            StringBuilder dbContext = new StringBuilder("--- SYSTEM CONTEXT ---\n");

            if (isAdmin) {
                long totalUsers = userRepository.count();
                long totalSubmissions = submissionRepository.count();
                dbContext.append("Role: ADMIN\n")
                         .append("Total Registered Users: ").append(totalUsers).append("\n")
                         .append("Total Platform Submissions: ").append(totalSubmissions).append("\n")
                         .append("You have full access to platform statistics.");
            } else {
                User user = userRepository.findByUsername(username).orElse(null);

                if (user == null) {
                    user = userRepository.findByEmail(username).orElse(null);
                }

                if (user == null) {
                    return CompletableFuture.completedFuture("⚠️ Security Sync Error: I cannot find your account data. Please log in again to refresh your session.");
                }

                long solvedCount = submissionRepository.countByUserIdAndStatus(user.getId(), com.codexo.enums.SubmissionStatus.ACCEPTED);

                dbContext.append("Role: USER\n")
                         .append("User Name: ").append(user.getUsername()).append("\n")
                         .append("Problems Solved: ").append(solvedCount).append("\n")
                         .append("You may only discuss this specific user's data and general coding concepts.");
            }

            dbContext.append("\n----------------------\n\n");
            String finalPrompt = systemPrompt + dbContext.toString() + "User Question: " + question;

            String response = callGeminiApi(finalPrompt);
            return CompletableFuture.completedFuture(response);
        } catch (Exception e) {
            log.error("Safely caught unexpected exception inside processChat async pipeline", e);
            return CompletableFuture.completedFuture("⚠️ AI Assistant encountered a minor internal processing issue. Your session is safe.");
        }
    }

    private String callGeminiApi(String promptText) {
        if (geminiApiKey == null || geminiApiKey.isBlank()) {
            return "⚠️ Gemini API key is not configured.";
        }

        for (int i = 0; i < MODEL_FALLBACK_CHAIN.length; i++) {
            String model = MODEL_FALLBACK_CHAIN[i];
            boolean isLastModel = i == MODEL_FALLBACK_CHAIN.length - 1;
            
            try {
                String result = callGeminiModel(model, promptText, isLastModel);
                if (result != null) {
                    return result; 
                }
            } catch (Exception e) {
                log.warn("Model {} threw an unhandled exception: {}. Moving to next fallback.", model, e.getMessage());
            }
        }
        return "⚠️ AI Assistant is currently experiencing high demand. Please try again shortly.";
    }

    private String callGeminiModel(String model, String promptText, boolean isLastModel) {
        // Appending key as query parameter ensures broad compatibility 
        String url = "https://generativelanguage.googleapis.com/v1beta/models/" + model + ":generateContent?key=" + geminiApiKey;

        Map<String, Object> part = new HashMap<>();
        part.put("text", promptText);

        Map<String, Object> content = new HashMap<>();
        content.put("parts", List.of(part));

        Map<String, Object> requestBody = new HashMap<>();
        requestBody.put("contents", List.of(content));

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        
        HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);

        int maxAttempts = 2;
        long backoffMillis = 1500L;

        for (int attempt = 1; attempt <= maxAttempts; attempt++) {
            try {
                ResponseEntity<String> response = restTemplate.postForEntity(url, entity, String.class);

                if (response.getBody() == null) {
                    return null;
                }

                ObjectMapper mapper = new ObjectMapper();
                JsonNode root = mapper.readTree(response.getBody());

                JsonNode candidates = root.path("candidates");
                if (!candidates.isArray() || candidates.isEmpty()) {
                    return null;
                }

                // FIX: Safely iterate through all parts in candidates[0].content.parts to extract text content,
                // handling modern Gemini models that include reasoning/thought signature parts before text parts.
                JsonNode parts = candidates.get(0).path("content").path("parts");
                if (parts.isArray()) {
                    StringBuilder responseText = new StringBuilder();
                    for (JsonNode partNode : parts) {
                        if (partNode.has("text") && !partNode.path("text").asText().isBlank()) {
                            if (responseText.length() > 0) {
                                responseText.append("\n");
                            }
                            responseText.append(partNode.path("text").asText());
                        }
                    }
                    if (responseText.length() > 0) {
                        return responseText.toString();
                    }
                }
                return null;

            } catch (HttpServerErrorException e) {
                log.warn("Gemini server error on model {} (Attempt {}/{}): {}", model, attempt, maxAttempts, e.getStatusCode());
                if (attempt == maxAttempts) {
                    return isLastModel ? "⚠️ AI service is temporarily unavailable." : null;
                }
                try { Thread.sleep(backoffMillis); } catch (InterruptedException ignored) { Thread.currentThread().interrupt(); }
                backoffMillis *= 2; 

            } catch (HttpClientErrorException e) {
                log.error("Gemini Client Error (4xx) on model {}: Status={}, Response={}", model, e.getStatusCode(), e.getResponseBodyAsString());
                return isLastModel ? "⚠️ AI Configuration issue or API key restriction encountered. Check server logs." : null;
                
            } catch (Exception e) {
                log.error("Unexpected error contacting Gemini API model {}", model, e);
                return isLastModel ? "⚠️ Failed to fetch response from AI engine." : null;
            }
        }

        return isLastModel ? "⚠️ AI service request timed out." : null;
    }
}
