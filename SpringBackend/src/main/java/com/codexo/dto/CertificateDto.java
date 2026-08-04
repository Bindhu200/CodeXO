package com.codexo.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class CertificateDto {
    private Long id;
    private String certificateHash;
    private Long userId;
    private String username;
    private String userEmail;
    private String milestoneType;
    private String title;
    private String description;
    private LocalDateTime issuedAt;
    private boolean isUnlocked; // Helper for frontend milestone tracking
}
