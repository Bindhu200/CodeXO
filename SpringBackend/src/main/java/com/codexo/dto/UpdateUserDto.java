package com.codexo.dto;

import com.codexo.enums.Role;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;

@Getter
@Setter
public class UpdateUserDto {

    @Size(min = 3, max = 50, message = "Username must be between 3 and 50 characters.")
    private String username;

    @Email(message = "Please specify a structurally valid email syntax address.")
    private String email;

    private String fullName;
    private String name;
    private String password;
    private Role role;
    private Boolean active;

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
}
