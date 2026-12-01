package com.example.jyobiken.project.service;

import com.example.jyobiken.project.dto.*;
import org.springframework.security.core.Authentication;

import java.util.List;

public interface ProjectService {
    ProjectPageResponse getProjects(
            Authentication authentication,
            String keyword,
            Integer academicYear,
            String category,
            List<String> tags,
            boolean includeHidden,
            String sort,
            String direction,
            int limit,
            int offset);

    ProjectResponse getProject(Long id, Authentication authentication);

    List<ProjectGroupResponse> getAvailableGroups(Authentication authentication);

    ProjectResponse create(ProjectCreateRequest request, Authentication authentication);

    ProjectResponse update(Long id, ProjectUpdateRequest request, Authentication authentication);

    ProjectResponse updateStatus(Long id, String status, Authentication authentication);

    ProjectResponse updateVisibility(Long id, String visibility, Authentication authentication);

    void delete(Long id, Authentication authentication);
}
