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
            "gemini-3.5-flash",
            "gemini-3.1-flash-lite",
            "gemini-3.1-pro-preview" 
    };

    public ChatService(UserRepository userRepository, SubmissionRepository submissionRepository) {
        this.userRepository = userRepository;
        this.submissionRepository = submissionRepository;
        this.restTemplate = new RestTemplate();
    }

    @Async
    public CompletableFuture<String> processChat(String question, String username, boolean isAdmin) {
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
                return CompletableFuture.completedFuture("⚠️ Security Sync Error: I cannot find your account data. Please click 'Log Out' on the sidebar and log in again to refresh your access token.");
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
    }

    private String callGeminiApi(String promptText) {
        for (int i = 0; i < MODEL_FALLBACK_CHAIN.length; i++) {
            String model = MODEL_FALLBACK_CHAIN[i];
            boolean isLastModel = i == MODEL_FALLBACK_CHAIN.length - 1;
            String result = callGeminiModel(model, promptText, isLastModel);
            
            if (result != null) {
                return result; 
            }
            log.warn("Model {} failed/overloaded/not-found, falling back to next model.", model);
        }
        return "⚠️ AI Assistant is currently experiencing high demand. Please try again in a minute.";
    }

    private String callGeminiModel(String model, String promptText, boolean isLastModel) {
        String url = "https://generativelanguage.googleapis.com/v1beta/models/" + model + ":generateContent";

        Map<String, Object> part = new HashMap<>();
        part.put("text", promptText);

        Map<String, Object> content = new HashMap<>();
        content.put("parts", List.of(part));

        Map<String, Object> requestBody = new HashMap<>();
        requestBody.put("contents", List.of(content));

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.set("x-goog-api-key", geminiApiKey);
        HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);

        int maxAttempts = 3;
        long backoffMillis = 2000L;

        for (int attempt = 1; attempt <= maxAttempts; attempt++) {
            try {
                ResponseEntity<String> response = restTemplate.postForEntity(url, entity, String.class);

                ObjectMapper mapper = new ObjectMapper();
                JsonNode root = mapper.readTree(response.getBody());

                JsonNode candidates = root.path("candidates");
                if (!candidates.isArray() || candidates.isEmpty()) {
                    return "⚠️ The AI was unable to generate a response for that prompt.";
                }

                return candidates.get(0)
                           .path("content")
                           .path("parts").get(0)
                           .path("text").asText();

            } catch (org.springframework.web.client.HttpServerErrorException e) {
                boolean isLastAttempt = attempt == maxAttempts;
                boolean isRetryable = e.getStatusCode().value() == 503 || e.getStatusCode().value() == 500;

                if (!isRetryable) {
                    return isLastModel ? "⚠️ AI service is currently unavailable." : null;
                }

                if (isLastAttempt) {
                    return isLastModel ? "⚠️ AI service is currently overloaded. Please try again later." : null;
                }

                try {
                    Thread.sleep(backoffMillis);
                } catch (InterruptedException ignored) {
                    Thread.currentThread().interrupt();
                }
                backoffMillis *= 2; 

            } catch (HttpClientErrorException e) {
                log.error("HTTP 4xx Error from Gemini API: {}", e.getResponseBodyAsString(), e);
                
                if (e.getStatusCode() == HttpStatus.NOT_FOUND) {
                    return null;
                }
                
                return isLastModel ? "⚠️ AI service configuration or quota issue. Please check API keys." : null;
            } catch (Exception e) {
                log.error("Unexpected error parsing Gemini API response", e);
                return isLastModel ? "⚠️ An unexpected error occurred while contacting the AI." : null;
            }
        }

        return isLastModel ? "⚠️ AI service is currently overloaded. Please try again in a minute." : null;
    }
}
