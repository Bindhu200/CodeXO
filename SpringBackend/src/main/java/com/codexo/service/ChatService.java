package com.codexo.service;

import com.codexo.entity.User;
import com.codexo.repository.SubmissionRepository;
import com.codexo.repository.UserRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestTemplate;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class ChatService {

    // NOTE: Google now issues "Auth keys" (prefix "AQ.") by default from AI Studio,
    // instead of the old "Standard keys" (prefix "AIza...").
    // Auth keys MUST be sent as the "x-goog-api-key" HTTP header, NOT as a "?key="
    // query parameter — sending them as a query param returns 401 UNAUTHENTICATED
    // ("Expected OAuth 2 access token..."). This is the fix applied below.
    @Value("${gemini.api.key}")
    private String geminiApiKey;

    private final UserRepository userRepository;
    private final SubmissionRepository submissionRepository;
    private final RestTemplate restTemplate;

    public ChatService(UserRepository userRepository, SubmissionRepository submissionRepository) {
        this.userRepository = userRepository;
        this.submissionRepository = submissionRepository;
        this.restTemplate = new RestTemplate();
    }

    public String processChat(String question, String username, boolean isAdmin) {
        // 1. Build the System Guardrail Prompt
        String systemPrompt = "You are the CodeXO AI Assistant. " +
                "Only answer questions based strictly on the context provided below. " +
                "If the context does not contain the answer, say 'I do not have access to that data.' " +
                "Keep answers concise, helpful, and formatted in plain text.\n\n";

        // 2. Fetch Database Context based on Role
        StringBuilder dbContext = new StringBuilder("--- SYSTEM CONTEXT ---\n");

        if (isAdmin) {
            long totalUsers = userRepository.count();
            long totalSubmissions = submissionRepository.count();
            dbContext.append("Role: ADMIN\n")
                     .append("Total Registered Users: ").append(totalUsers).append("\n")
                     .append("Total Platform Submissions: ").append(totalSubmissions).append("\n")
                     .append("You have full access to platform statistics.");
        } else {
            // 1. Try to find by Username
            User user = userRepository.findByUsername(username).orElse(null);

            // 2. If not found, try to find by Email (JWT often uses email as the subject)
            if (user == null) {
                user = userRepository.findByEmail(username).orElse(null);
            }

            // 3. If STILL not found, return a polite error directly to the chat UI
            if (user == null) {
                return "⚠️ Security Sync Error: I cannot find your account data (Identity: " + username + "). Please click 'Log Out' on the sidebar and log in again to refresh your access token.";
            }

            // 4. If user is found, proceed normally!
            long solvedCount = submissionRepository.countByUserIdAndStatus(user.getId(), com.codexo.enums.SubmissionStatus.ACCEPTED);

            dbContext.append("Role: USER\n")
                     .append("User Name: ").append(user.getUsername()).append("\n")
                     .append("Problems Solved: ").append(solvedCount).append("\n")
                     .append("You may only discuss this specific user's data and general coding concepts.");
        }

        dbContext.append("\n----------------------\n\n");

        // 3. Combine into final prompt
        String finalPrompt = systemPrompt + dbContext.toString() + "User Question: " + question;

        // 4. Call Gemini API
        return callGeminiApi(finalPrompt);
    }

    private String callGeminiApi(String promptText) {
        // NOTE: gemini-2.5-flash returns 404 "no longer available to new users" for
        // keys/projects created after Google's cutover — gemini-3.5-flash is now the
        // current default model in Google's own docs/examples. Key is NOT passed as
        // a query param (see x-goog-api-key header below).
        String url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:generateContent";

        // Construct Gemini JSON payload
        Map<String, Object> part = new HashMap<>();
        part.put("text", promptText);

        Map<String, Object> content = new HashMap<>();
        content.put("parts", List.of(part));

        Map<String, Object> requestBody = new HashMap<>();
        requestBody.put("contents", List.of(content));

        // FIX: Auth keys (prefix "AQ.") must be sent via the "x-goog-api-key" header.
        // The old "?key=" query-string method only works for legacy "AIza..." Standard
        // keys and returns 401 for the new Auth key format.
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.set("x-goog-api-key", geminiApiKey);
        HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);

        try {
            ResponseEntity<String> response = restTemplate.postForEntity(url, entity, String.class);

            // Parse the nested JSON response to extract just the text
            ObjectMapper mapper = new ObjectMapper();
            JsonNode root = mapper.readTree(response.getBody());

            JsonNode candidates = root.path("candidates");
            if (!candidates.isArray() || candidates.isEmpty()) {
                // Handles cases where the prompt was blocked by safety filters, etc.
                JsonNode promptFeedback = root.path("promptFeedback");
                return "⚠️ Gemini returned no candidates. Feedback: " + promptFeedback.toString();
            }

            return candidates.get(0)
                       .path("content")
                       .path("parts").get(0)
                       .path("text").asText();

        } catch (HttpClientErrorException e) {
            // Surfaces the real Google error body (e.g. 401 invalid key, 403 API not
            // enabled, 429 quota) instead of a generic message, which makes this much
            // easier to debug from the chat UI itself.
            e.printStackTrace();
            return "⚠️ Gemini API Error (" + e.getStatusCode() + "): " + e.getResponseBodyAsString();
        } catch (Exception e) {
            e.printStackTrace();
            return "⚠️ Gemini API Error Details: " + e.getMessage();
        }
    }
}
