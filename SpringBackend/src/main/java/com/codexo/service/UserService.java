package com.codexo.service;

import com.codexo.dto.UserDto;
import org.springframework.web.multipart.MultipartFile;
import java.util.List;

public interface UserService {
    List<UserDto> getAllUsers();
    UserDto getUserById(Long id);
    UserDto createUser(UserDto userDto);
    UserDto updateUser(Long id, UserDto userDto);
    void deleteUser(Long id);
    
    // NEW METHOD
    UserDto uploadProfilePic(String identifier, MultipartFile file);
}