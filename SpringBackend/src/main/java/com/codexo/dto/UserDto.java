package com.codexo.dto;

import com.codexo.enums.Role;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class UserDto {

    private Long id;

    @Size(min = 3, max = 30, message = "Username must be 3-30 characters")
    private String username;

    @Email(message = "Enter a valid email address")
    private String email;

    private String password; 

    private String fullName;
    private String name;
    
    private Role role;
    private boolean active;

    private String profilePic;
    
    @com.fasterxml.jackson.annotation.JsonProperty("isHostVerified")
    private boolean isHostVerified;

    public boolean isHostVerified() {
        return isHostVerified;
    }

    public boolean getHostVerified() {
        return isHostVerified;
    }

    public void setHostVerified(boolean hostVerified) {
        this.isHostVerified = hostVerified;
    }

    private String organizationDetails;

    private String phone;
    private String gender;
    private LocalDate birthDate;
    private String bio;
    private String githubUrl;
    private String linkedinUrl;
    private String portfolioUrl;
    private String preferredLanguage;
    private String location;
    private String institution;
    private String degree;
    private Integer graduationYear;
    private String skills;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
