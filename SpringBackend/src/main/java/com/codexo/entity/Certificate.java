package com.codexo.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "certificates")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Certificate {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String certificateHash; // e.g. CXO-88F3A29B

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(nullable = false)
    private String milestoneType; // e.g. CENTURION_100, MASTERY_DP

    @Column(nullable = false)
    private String title; // e.g. "CodeXO Centurion"

    @Column(length = 500)
    private String description;

    @Column(nullable = false)
    private LocalDateTime issuedAt;
}
