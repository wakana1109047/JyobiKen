package com.example.jyobiken.project.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import jakarta.validation.constraints.Min;

import java.util.List;

public record ProjectUpdateRequest(
        @NotBlank @Size(max = 255) String title,
        @Size(max = 2000) String summary,
        @Size(max = 30000) String details,
        @NotBlank @Size(max = 50) String category,
        @NotNull @Min(2000) Integer academicYear,
        @NotBlank @Size(max = 20) String status,
        @NotBlank @Size(max = 20) String visibility,
        @Size(max = 10) List<@NotBlank @Size(max = 10) String> tags) {
}
