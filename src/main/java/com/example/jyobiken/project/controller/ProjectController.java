package com.example.jyobiken.project.controller;

import com.example.jyobiken.project.dto.*;
import com.example.jyobiken.project.service.ProjectService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/projects")
public class ProjectController {
    private final ProjectService projectService;

    public ProjectController(ProjectService projectService) {
        this.projectService = projectService;
    }

    @GetMapping
    public ProjectPageResponse getAllProjects(
            Authentication authentication,
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) Integer academicYear,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) List<String> tags,
            @RequestParam(defaultValue = "false") boolean includeHidden,
            @RequestParam(defaultValue = "academicYear") String sort,
            @RequestParam(defaultValue = "desc") String direction,
            @RequestParam(defaultValue = "12") int limit,
            @RequestParam(defaultValue = "0") int offset) {
        return projectService.getProjects(
                authentication, keyword, academicYear, category, tags, includeHidden,
                sort, direction, limit, offset);
    }

    @GetMapping("/groups")
    public List<ProjectGroupResponse> getAvailableGroups(Authentication authentication) {
        return projectService.getAvailableGroups(authentication);
    }

    @GetMapping("/{id}")
    public ProjectResponse getProject(@PathVariable Long id, Authentication authentication) {
        return projectService.getProject(id, authentication);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ProjectResponse create(
            @Valid @RequestBody ProjectCreateRequest request,
            Authentication authentication) {
        return projectService.create(request, authentication);
    }

    @PutMapping("/{id}")
    public ProjectResponse update(
            @PathVariable Long id,
            @Valid @RequestBody ProjectUpdateRequest request,
            Authentication authentication) {
        return projectService.update(id, request, authentication);
    }

    @PatchMapping("/{id}/status")
    public ProjectResponse updateStatus(
            @PathVariable Long id,
            @Valid @RequestBody ProjectStatusUpdateRequest request,
            Authentication authentication) {
        return projectService.updateStatus(id, request.status(), authentication);
    }

    @PatchMapping("/{id}/visibility")
    public ProjectResponse updateVisibility(
            @PathVariable Long id,
            @Valid @RequestBody ProjectVisibilityUpdateRequest request,
            Authentication authentication) {
        return projectService.updateVisibility(id, request.visibility(), authentication);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id, Authentication authentication) {
        projectService.delete(id, authentication);
    }
}
