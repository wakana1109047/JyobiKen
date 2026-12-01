package com.example.jyobiken.project.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ProjectStatusUpdateRequest(@NotBlank @Size(max = 20) String status) {
}
