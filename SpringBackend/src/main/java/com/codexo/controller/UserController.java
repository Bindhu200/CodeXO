package com.codexo.controller;

import com.codexo.dto.UpdateUserDto;
import com.codexo.dto.UserDto;
import com.codexo.entity.User;
import com.codexo.repository.UserRepository;
import com.codexo.service.UserService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;
    private final UserRepository userRepository;

    public UserController(UserService userService, UserRepository userRepository) {
        this.userService = userService;
        this.userRepository = userRepository;
    }

    @GetMapping
    @PreAuthorize("hasAnyAuthority('ROLE_ADMIN', 'ADMIN')") 
    public ResponseEntity<List<UserDto>> getAllUsers() {
        return ResponseEntity.ok(userService.getAllUsers());
    }

    @GetMapping("/{id}")
    public ResponseEntity<UserDto> getUserById(@PathVariable Long id, Authentication authentication) {
        String currentUsername = authentication.getName();
        UserDto targetUser = userService.getUserById(id);
        boolean isAdmin = authentication.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN") || a.getAuthority().equals("ADMIN"));

        if (!isAdmin && !targetUser.getUsername().equalsIgnoreCase(currentUsername) && !targetUser.getEmail().equalsIgnoreCase(currentUsername)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }

        return ResponseEntity.ok(targetUser);
    }

    @PostMapping
    @PreAuthorize("hasAnyAuthority('ROLE_ADMIN', 'ADMIN')") 
    public ResponseEntity<UserDto> createUser(@Valid @RequestBody UserDto userDto) {
        return new ResponseEntity<>(userService.createUser(userDto), HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    public ResponseEntity<UserDto> updateUser(@PathVariable Long id, @RequestBody UpdateUserDto updateDto, Authentication authentication) {

        String currentUsername = authentication.getName();
        UserDto targetUser = userService.getUserById(id);
        boolean isAdmin = authentication.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN") || a.getAuthority().equals("ADMIN"));
        
        if (!isAdmin && !targetUser.getUsername().equals(currentUsername) && !targetUser.getEmail().equals(currentUsername)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }

        UserDto userDto = new UserDto();
        userDto.setUsername(updateDto.getUsername());
        userDto.setEmail(updateDto.getEmail());
        userDto.setFullName(updateDto.getFullName());
        userDto.setName(updateDto.getName());
        userDto.setPhone(updateDto.getPhone());
        userDto.setGender(updateDto.getGender());
        userDto.setBirthDate(updateDto.getBirthDate());
        userDto.setBio(updateDto.getBio());
        userDto.setGithubUrl(updateDto.getGithubUrl());
        userDto.setLinkedinUrl(updateDto.getLinkedinUrl());
        userDto.setPortfolioUrl(updateDto.getPortfolioUrl());
        userDto.setPreferredLanguage(updateDto.getPreferredLanguage());
        userDto.setLocation(updateDto.getLocation());
        userDto.setInstitution(updateDto.getInstitution());
        userDto.setDegree(updateDto.getDegree());
        userDto.setGraduationYear(updateDto.getGraduationYear());
        userDto.setSkills(updateDto.getSkills());
        
        userDto.setOrganizationDetails(updateDto.getOrganizationDetails());

        return ResponseEntity.ok(userService.updateUser(id, userDto));
    }

    @PostMapping("/{id}/apply-host")
    public ResponseEntity<?> applyForHost(@PathVariable Long id, @RequestBody Map<String, String> payload, Authentication authentication) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        String currentUsername = authentication.getName();
        boolean isAdmin = authentication.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN") || a.getAuthority().equals("ADMIN"));
        
        if (!isAdmin && !user.getEmail().equalsIgnoreCase(currentUsername) && !user.getUsername().equalsIgnoreCase(currentUsername)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("message", "Unauthorized to apply on behalf of this user."));
        }
        
        String orgDetails = payload.get("organizationDetails");
        if (orgDetails != null && !orgDetails.trim().isEmpty()) {
            user.setOrganizationDetails(orgDetails);
            user.setHostVerified(false); 
            userRepository.save(user);
            return ResponseEntity.ok(Map.of("message", "Host application submitted successfully."));
        }
        return ResponseEntity.badRequest().body("Organization details cannot be empty.");
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyAuthority('ROLE_ADMIN', 'ADMIN')") 
    public ResponseEntity<Void> deleteUser(@PathVariable Long id) {
        userService.deleteUser(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/profile-pic")
    public ResponseEntity<UserDto> uploadProfilePic(
            @RequestParam("file") MultipartFile file,
            Authentication authentication) {
        return ResponseEntity.ok(userService.uploadProfilePic(authentication.getName(), file));
    }
}
