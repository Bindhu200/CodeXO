package com.codexo.controller;

import com.codexo.dto.CertificateDto;
import com.codexo.entity.User;
import com.codexo.repository.UserRepository;
import com.codexo.service.CertificateService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/certificates")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class CertificateController {

    private final CertificateService certificateService;
    private final UserRepository userRepository;

    @GetMapping("/admin/all")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<CertificateDto>> getAllCertificates() {
        return ResponseEntity.ok(certificateService.getAllCertificates());
    }

    @GetMapping("/my")
    public ResponseEntity<List<CertificateDto>> getMyCertificates(Authentication auth) {
        Long userId = extractUserIdFromAuth(auth);
        return ResponseEntity.ok(certificateService.getUserCertificates(userId));
    }

    @PostMapping("/claim/{milestoneType}")
    public ResponseEntity<?> claimCertificate(
            @PathVariable String milestoneType,
            Authentication auth
    ) {
        try {
            Long userId = extractUserIdFromAuth(auth);
            CertificateDto claimed = certificateService.claimCertificate(userId, milestoneType);
            return ResponseEntity.ok(claimed);
        } catch (IllegalArgumentException | IllegalStateException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body("Failed to claim: " + e.getMessage());
        }
    }

    @GetMapping("/public/verify/{hash}")
    public ResponseEntity<CertificateDto> verifyCertificate(@PathVariable String hash) {
        return ResponseEntity.ok(certificateService.verifyCertificateByHash(hash));
    }

    private Long extractUserIdFromAuth(Authentication auth) {
        if (auth == null || auth.getName() == null) {
            throw new RuntimeException("Unauthenticated request.");
        }
        String principal = auth.getName();
        User user = userRepository.findByUsername(principal)
                .orElseGet(() -> userRepository.findByEmail(principal)
                        .orElseThrow(() -> new RuntimeException("User not found for identity: " + principal)));
        return user.getId();
    }
}
