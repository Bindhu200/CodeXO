package com.codexo.service;

import com.codexo.dto.CertificateDto;
import com.codexo.entity.Certificate;
import com.codexo.entity.User;
import com.codexo.enums.SubmissionStatus;
import com.codexo.repository.CertificateRepository;
import com.codexo.repository.SubmissionRepository;
import com.codexo.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;

@Service
@RequiredArgsConstructor
public class CertificateService {

    private final CertificateRepository certificateRepository;
    private final UserRepository userRepository;
    private final SubmissionRepository submissionRepository;

    @Transactional(readOnly = true)
    public List<CertificateDto> getUserCertificates(Long userId) {
        List<Certificate> certs = certificateRepository.findByUserIdOrderByIssuedAtDesc(userId);
        return certs.stream().map(this::mapToDto).toList();
    }

    @Transactional
    public CertificateDto claimCertificate(Long userId, String milestoneType) {
        String normalizedType = milestoneType.toUpperCase();

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found with ID: " + userId));

        if (certificateRepository.existsByUserIdAndMilestoneType(userId, normalizedType)) {
            throw new IllegalStateException("Certificate already claimed!");
        }

        boolean eligible = checkEligibility(userId, normalizedType);
        if (!eligible) {
            throw new IllegalArgumentException("Milestone conditions not yet fulfilled for " + normalizedType);
        }

        String hash = "CXO-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();

        Certificate cert = Certificate.builder()
                .certificateHash(hash)
                .user(user)
                .milestoneType(normalizedType)
                .title(getMilestoneTitle(normalizedType))
                .description(getMilestoneDescription(normalizedType))
                .issuedAt(LocalDateTime.now())
                .build();

        Certificate saved = certificateRepository.save(cert);
        return mapToDto(saved);
    }

    // --- NEW: DYNAMIC COURSE CERTIFICATE ISSUER ---
    @Transactional
    public CertificateDto issueCourseCertificate(Long userId, String courseTitle) {
        // Create a safe, unique milestone identifier from the course title
        String milestoneType = "COURSE_" + courseTitle.toUpperCase().replaceAll("[^A-Z0-9]", "_");

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found with ID: " + userId));

        if (certificateRepository.existsByUserIdAndMilestoneType(userId, milestoneType)) {
            throw new IllegalStateException("Certificate already claimed!");
        }

        // Distinct hash prefix 'CXO-C-' for courses
        String hash = "CXO-C-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();

        Certificate cert = Certificate.builder()
                .certificateHash(hash)
                .user(user)
                .milestoneType(milestoneType)
                .title(courseTitle + " Mastery Certification")
                .description("Awarded for achieving a passing score in the official CodeXO " + courseTitle + " assessment.")
                .issuedAt(LocalDateTime.now())
                .build();

        Certificate saved = certificateRepository.save(cert);
        return mapToDto(saved);
    }

    @Transactional
    public CertificateDto issueManualCertificate(String usernameOrEmail, String title, String description, String milestoneType) {
        User user = userRepository.findByUsername(usernameOrEmail)
                .orElseGet(() -> userRepository.findByEmail(usernameOrEmail)
                        .orElseThrow(() -> new IllegalArgumentException("User not found: " + usernameOrEmail)));

        String hash = "CXO-M-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        String mType = (milestoneType != null && !milestoneType.isBlank()) ? milestoneType.toUpperCase() : "MANUAL_AWARD";

        Certificate cert = Certificate.builder()
                .certificateHash(hash)
                .user(user)
                .milestoneType(mType)
                .title(title != null && !title.isBlank() ? title : "CodeXO Custom Achievement Certificate")
                .description(description != null && !description.isBlank() ? description : "Granted directly by administrative authorization.")
                .issuedAt(LocalDateTime.now())
                .build();

        Certificate saved = certificateRepository.save(cert);
        return mapToDto(saved);
    }
    // ----------------------------------------------

    @Transactional(readOnly = true)
    public List<CertificateDto> getAllCertificates() {
        return certificateRepository.findAll().stream()
                .map(this::mapToDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public CertificateDto verifyCertificateByHash(String hash) {
        Certificate cert = certificateRepository.findByCertificateHash(hash)
                .orElseThrow(() -> new IllegalArgumentException("Invalid certificate hash: " + hash));
        return mapToDto(cert);
    }

    private boolean checkEligibility(Long userId, String milestoneType) {
        long solvedCount = submissionRepository.countDistinctSolvedProblemsByUser(userId, SubmissionStatus.ACCEPTED);

        return switch (milestoneType.toUpperCase()) {
            case "EXPERT_1000" -> solvedCount >= 1000;
            case "MASTER_500"   -> solvedCount >= 500;
            case "PRO_250"      -> solvedCount >= 250;
            default -> false;
        };
    }

    private String getMilestoneTitle(String milestoneType) {
        return switch (milestoneType.toUpperCase()) {
            case "PRO_250"      -> "CodeXO Algorithmic Vanguard";
            case "MASTER_500"   -> "CodeXO Senior Competitive Programmer";
            case "EXPERT_1000"  -> "CodeXO Grandmaster Centurion";
            default -> "CodeXO Achievement";
        };
    }

    private String getMilestoneDescription(String milestoneType) {
        return switch (milestoneType.toUpperCase()) {
            case "PRO_250"      -> "Awarded for successfully solving 250 competitive programming problems on CodeXO.";
            case "MASTER_500"   -> "Awarded for mastering complex data structures and solving 500 problems on CodeXO.";
            case "EXPERT_1000"  -> "Awarded for exceptional algorithmic mastery and solving 1000 problems on CodeXO.";
            default -> "Awarded for outstanding algorithm achievement.";
        };
    }

    private CertificateDto mapToDto(Certificate cert) {
        return CertificateDto.builder()
                .id(cert.getId())
                .certificateHash(cert.getCertificateHash())
                .userId(cert.getUser().getId())
                .username(cert.getUser().getUsername())
                .userEmail(cert.getUser().getEmail())
                .milestoneType(cert.getMilestoneType())
                .title(cert.getTitle())
                .description(cert.getDescription())
                .issuedAt(cert.getIssuedAt())
                .isUnlocked(true)
                .build();
    }
}