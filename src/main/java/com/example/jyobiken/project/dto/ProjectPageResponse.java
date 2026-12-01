package com.example.jyobiken.project.dto;

import java.util.List;

public record ProjectPageResponse(
        List<ProjectResponse> items,
        long total,
        int limit,
        int offset) {
}
