package com.example.jyobiken.project.dto;

import java.util.List;

public record ProjectResponse (
        Long id,
        Long groupId,
        String groupName,
        String title,
        String summary,
        String details,
        String category,
        Integer academicYear,
        String status,
        String visibility,
        List<String> tags,
        List<ProjectMemberResponse> members,
        boolean canManage
) {
}
