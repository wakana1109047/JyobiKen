package com.example.jyobiken.project.mapper;

import com.example.jyobiken.project.dto.ProjectResponse;
import com.example.jyobiken.project.dto.ProjectMemberResponse;
import com.example.jyobiken.project.entity.Project;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class ProjectMapper {

    public ProjectResponse toResponse(
            Project project,
            List<String> tags,
            List<ProjectMemberResponse> members,
            boolean canManage) {
        return new ProjectResponse(
                project.getId(),
                project.getGroupId(),
                project.getGroupName(),
                project.getTitle(),
                project.getSummary(),
                project.getDetails(),
                project.getCategory(),
                project.getAcademicYear(),
                project.getStatus(),
                project.getVisibility(),
                tags,
                members,
                canManage);
    }
}
