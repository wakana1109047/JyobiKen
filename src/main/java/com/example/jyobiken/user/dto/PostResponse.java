package com.example.jyobiken.user.dto;

import java.time.LocalDateTime;

public record PostResponse(
        Long id,
        Long projectId,
        Long groupId,
        String projectName,
        Long authorId,
        String authorName,
        String title,
        String content,
        String status,
        LocalDateTime publishedAt,
        LocalDateTime createdAt,
        LocalDateTime updatedAt,
        boolean mine) {
}
