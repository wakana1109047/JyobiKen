package com.example.jyobiken.user.dto;

import com.example.jyobiken.user.entity.GroupRole;
import jakarta.validation.constraints.NotNull;

public record GroupRoleUpdateRequest(@NotNull GroupRole role) {
}
