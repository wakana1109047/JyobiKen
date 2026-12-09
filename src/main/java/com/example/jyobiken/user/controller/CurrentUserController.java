package com.example.jyobiken.user.controller;

import com.example.jyobiken.user.repository.GroupMemberRepository;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.jyobiken.user.dto.CurrentUserResponse;
import com.example.jyobiken.user.dto.ProfileUpdateRequest;
import com.example.jyobiken.user.dto.UserResponse;
import com.example.jyobiken.user.exception.ResourceNotFoundException;
import com.example.jyobiken.user.mapper.UserMapper;
import com.example.jyobiken.user.repository.UserRepository;
import com.example.jyobiken.user.service.UserService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;

@RestController
@RequestMapping("/api/me")
public class CurrentUserController {

    private final UserRepository userRepository;
    private final GroupMemberRepository groupMemberRepository;
    private final UserMapper userMapper;
    private final UserService userService;
    private final SecurityContextRepository securityContextRepository;

    public CurrentUserController(
            UserRepository userRepository,
            GroupMemberRepository groupMemberRepository,
            UserMapper userMapper,
            UserService userService,
            SecurityContextRepository securityContextRepository) {
        this.userRepository = userRepository;
        this.groupMemberRepository = groupMemberRepository;
        this.userMapper = userMapper;
        this.userService = userService;
        this.securityContextRepository = securityContextRepository;
    }

    @GetMapping
    public CurrentUserResponse getCurrentUser(Authentication authentication) {
        var user = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new ResourceNotFoundException("Current user account not found."));
        return new CurrentUserResponse(
                userMapper.toResponse(user),
                groupMemberRepository.findByUserId(user.getId()));
    }

    @PutMapping
    public UserResponse updateCurrentUser(
            @Valid @RequestBody ProfileUpdateRequest request,
            Authentication authentication,
            HttpServletRequest servletRequest,
            HttpServletResponse servletResponse) {
        UserResponse updated = userService.updateCurrentUserProfile(authentication.getName(), request);
        if (!authentication.getName().equals(updated.email())) {
            SecurityContext context = SecurityContextHolder.createEmptyContext();
            context.setAuthentication(new UsernamePasswordAuthenticationToken(
                    updated.email(), null, authentication.getAuthorities()));
            SecurityContextHolder.setContext(context);
            securityContextRepository.saveContext(context, servletRequest, servletResponse);
        }
        return updated;
    }
}
