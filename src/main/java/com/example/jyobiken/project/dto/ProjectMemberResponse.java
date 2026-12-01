package com.example.jyobiken.project.dto;

import com.example.jyobiken.user.entity.GroupRole;

public record ProjectMemberResponse(Long id, String name, GroupRole role) {
}
