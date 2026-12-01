package com.example.jyobiken.user.controller;

import com.example.jyobiken.user.dto.PostCreateRequest;
import com.example.jyobiken.user.dto.PostResponse;
import com.example.jyobiken.user.dto.PostUpdateRequest;
import com.example.jyobiken.user.service.PostService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

import java.util.List;

@RestController
@RequestMapping("/api/posts")
public class PostController {
    private final PostService postService;

    public PostController(PostService postService) {
        this.postService = postService;
    }

    @GetMapping("/csrf")
    public Map<String, String> csrf(CsrfToken token) {
        return Map.of("headerName", token.getHeaderName(), "token", token.getToken());
    }

    @GetMapping("/timeline")
    public List<PostResponse> timeline(
            Authentication authentication,
            @RequestParam(required = false) String keyword) {
        return postService.timeline(authentication, keyword);
    }

    @GetMapping("/mine")
    public List<PostResponse> mine(Authentication authentication) {
        return postService.mine(authentication);
    }

    @GetMapping("/{id}")
    public PostResponse findById(@PathVariable Long id, Authentication authentication) {
        return postService.findById(id, authentication);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public PostResponse create(
            @Valid @RequestBody PostCreateRequest request,
            Authentication authentication) {
        return postService.create(request, authentication);
    }

    @PutMapping("/{id}")
    public PostResponse update(
            @PathVariable Long id,
            @Valid @RequestBody PostUpdateRequest request,
            Authentication authentication) {
        return postService.update(id, request, authentication);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id, Authentication authentication) {
        postService.delete(id, authentication);
    }
}
