package com.example.jyobiken.user.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record PostCreateRequest(
        Long projectId,
        Long groupId,
        @NotBlank @Size(max = 255) String title,
        @NotBlank String content,
        @Size(max = 20) String status) {
}
