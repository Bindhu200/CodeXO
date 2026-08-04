package com.codexo.service.impl;

import com.codexo.dto.UserDto;
import com.codexo.entity.User;
import com.codexo.exception.ResourceNotFoundException;
import com.codexo.repository.CertificateRepository;
import com.codexo.repository.SubmissionRepository;
import com.codexo.repository.UserRepository;
import com.codexo.service.UserService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class UserServiceImpl implements UserService {

    private final UserRepository userRepository;
    private final SubmissionRepository submissionRepository;
    private final CertificateRepository certificateRepository;

    public UserServiceImpl(UserRepository userRepository,
                           SubmissionRepository submissionRepository,
                           CertificateRepository certificateRepository) {
        this.userRepository = userRepository;
        this.submissionRepository = submissionRepository;
        this.certificateRepository = certificateRepository;
    }

    @Override
    public List<UserDto> getAllUsers() {
        return userRepository.findAll().stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Override
    public UserDto getUserById(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + id));
        return mapToDto(user);
    }

    @Override
    public UserDto createUser(UserDto userDto) {
        User user = mapToEntity(userDto);
        if (user.getPassword() == null || user.getPassword().trim().isEmpty()) {
            user.setPassword("defaultSecretPassword123!");
        }
        user.setCreatedAt(LocalDateTime.now());
        user.setUpdatedAt(LocalDateTime.now());
        User savedUser = userRepository.save(user);
        return mapToDto(savedUser);
    }

    @Override
    @Transactional
    public UserDto updateUser(Long id, UserDto userDto) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + id));

        if (userDto.getEmail() != null && !user.getEmail().equalsIgnoreCase(userDto.getEmail()) 
                && userRepository.existsByEmail(userDto.getEmail())) {
            throw new IllegalArgumentException("The specified email address is already bound to another profile.");
        }

        if (userDto.getUsername() != null && !user.getUsername().equalsIgnoreCase(userDto.getUsername()) 
                && userRepository.existsByUsername(userDto.getUsername())) {
            throw new IllegalArgumentException("The specified username handle is already taken.");
        }

        String newName = userDto.getFullName() != null ? userDto.getFullName() : userDto.getName();
        if (newName != null && !newName.trim().isEmpty()) {
            user.setFullName(newName);
        }

        if (userDto.getUsername() != null && !userDto.getUsername().trim().isEmpty()) {
            user.setUsername(userDto.getUsername());
        }

        if (userDto.getEmail() != null && !userDto.getEmail().trim().isEmpty()) {
            user.setEmail(userDto.getEmail());
        }

        if (userDto.getRole() != null) {
            user.setRole(userDto.getRole());
        }

        if (userDto.getPassword() != null && !userDto.getPassword().trim().isEmpty()) {
            user.setPassword(userDto.getPassword()); 
        }

        user.setPhone(userDto.getPhone());
        user.setGender(userDto.getGender());
        user.setBirthDate(userDto.getBirthDate());
        user.setBio(userDto.getBio());
        user.setGithubUrl(userDto.getGithubUrl());
        user.setLinkedinUrl(userDto.getLinkedinUrl());
        user.setPortfolioUrl(userDto.getPortfolioUrl());
        user.setPreferredLanguage(userDto.getPreferredLanguage());
        user.setLocation(userDto.getLocation());
        user.setInstitution(userDto.getInstitution());
        user.setDegree(userDto.getDegree());
        user.setGraduationYear(userDto.getGraduationYear());
        user.setSkills(userDto.getSkills());

        user.setUpdatedAt(LocalDateTime.now());

        User updatedUser = userRepository.save(user);
        return mapToDto(updatedUser);
    }

    @Override
    @Transactional
    public void deleteUser(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + id));

        submissionRepository.deleteByUserId(id);
        certificateRepository.deleteByUserId(id);

        userRepository.delete(user);
    }

    private UserDto mapToDto(User user) {
        UserDto dto = new UserDto();
        dto.setId(user.getId());
        dto.setUsername(user.getUsername());
        dto.setEmail(user.getEmail());
        dto.setFullName(user.getFullName());
        dto.setName(user.getFullName());
        dto.setRole(user.getRole());
        dto.setActive(user.isActive());
        
        dto.setPhone(user.getPhone());
        dto.setGender(user.getGender());
        dto.setBirthDate(user.getBirthDate());
        dto.setBio(user.getBio());
        dto.setGithubUrl(user.getGithubUrl());
        dto.setLinkedinUrl(user.getLinkedinUrl());
        dto.setPortfolioUrl(user.getPortfolioUrl());
        dto.setPreferredLanguage(user.getPreferredLanguage());
        dto.setLocation(user.getLocation());
        dto.setInstitution(user.getInstitution());
        dto.setDegree(user.getDegree());
        dto.setGraduationYear(user.getGraduationYear());
        dto.setSkills(user.getSkills());

        dto.setCreatedAt(user.getCreatedAt());
        dto.setUpdatedAt(user.getUpdatedAt());
        return dto;
    }

    private User mapToEntity(UserDto dto) {
        User user = new User();
        user.setUsername(dto.getUsername());
        user.setEmail(dto.getEmail());
        String nameValue = dto.getFullName() != null ? dto.getFullName() : dto.getName();
        user.setFullName(nameValue);
        user.setRole(dto.getRole());
        user.setActive(dto.isActive());
        user.setPassword(dto.getPassword());

        user.setPhone(dto.getPhone());
        user.setGender(dto.getGender());
        user.setBirthDate(dto.getBirthDate());
        user.setBio(dto.getBio());
        user.setGithubUrl(dto.getGithubUrl());
        user.setLinkedinUrl(dto.getLinkedinUrl());
        user.setPortfolioUrl(dto.getPortfolioUrl());
        user.setPreferredLanguage(dto.getPreferredLanguage());
        user.setLocation(dto.getLocation());
        user.setInstitution(dto.getInstitution());
        user.setDegree(dto.getDegree());
        user.setGraduationYear(dto.getGraduationYear());
        user.setSkills(dto.getSkills());

        return user;
    }
}
