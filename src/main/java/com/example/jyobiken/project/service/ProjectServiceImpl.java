package com.example.jyobiken.project.service;

import com.example.jyobiken.project.dto.*;
import com.example.jyobiken.project.entity.Project;
import com.example.jyobiken.project.mapper.ProjectMapper;
import com.example.jyobiken.project.repository.ProjectRepository;
import com.example.jyobiken.user.exception.DuplicateResourceException;
import com.example.jyobiken.user.exception.ResourceNotFoundException;
import com.example.jyobiken.user.repository.GroupMemberRepository;
import com.example.jyobiken.user.repository.UserRepository;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;

@Service
public class ProjectServiceImpl implements ProjectService {
    private final ProjectRepository projectRepository;
    private final ProjectMapper projectMapper;
    private final UserRepository userRepository;
    private final GroupMemberRepository groupMemberRepository;

    public ProjectServiceImpl(
            ProjectRepository projectRepository,
            ProjectMapper projectMapper,
            UserRepository userRepository,
            GroupMemberRepository groupMemberRepository) {
        this.projectRepository = projectRepository;
        this.projectMapper = projectMapper;
        this.userRepository = userRepository;
        this.groupMemberRepository = groupMemberRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public ProjectPageResponse getProjects(
            Authentication authentication,
            String keyword,
            Integer academicYear,
            String category,
            List<String> tags,
            boolean includeHidden,
            String sort,
            String direction,
            int limit,
            int offset) {
        if (limit < 1 || limit > 100 || offset < 0 || offset > 100000) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "limit must be 1..100 and offset must be 0..100000.");
        }
        if (keyword != null && keyword.length() > 100) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "keyword must be 100 characters or fewer.");
        }
        if (category != null && category.length() > 50) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "category must be 50 characters or fewer.");
        }
        if (academicYear != null && (academicYear < 2000 || academicYear > 9999)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "academicYear must be between 2000 and 9999.");
        }
        if (tags != null && tags.size() > 10) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "At most 10 tags may be searched.");
        }
        String normalizedSort = normalizeSort(sort);
        String normalizedDirection = normalizeDirection(direction);
        Long userId = currentUserId(authentication);
        boolean admin = isAdmin(authentication);
        List<String> normalizedTags = normalizeTags(tags);
        boolean showHidden = admin && includeHidden;

        List<Project> projects = projectRepository.findAll(
                userId, showHidden, keyword, academicYear, category, normalizedTags,
                normalizedSort, normalizedDirection, limit, offset);
        List<Long> projectIds = projects.stream().map(Project::getId).toList();
        List<Long> groupIds = projects.stream().map(Project::getGroupId).distinct().toList();
        Map<Long, List<String>> tagsByProject = projectRepository.findTagsByProjectIds(projectIds);
        Map<Long, List<ProjectMemberResponse>> membersByGroup = projectRepository.findMembersByGroupIds(groupIds);
        Set<Long> manageableGroups = admin ? Set.of() : groupMemberRepository.findGroupIdsByUserId(userId);
        List<ProjectResponse> items = projects.stream()
                .map(project -> projectMapper.toResponse(
                        project,
                        tagsByProject.getOrDefault(project.getId(), List.of()),
                        membersByGroup.getOrDefault(project.getGroupId(), List.of()),
                        admin || manageableGroups.contains(project.getGroupId())))
                .toList();
        long total = projectRepository.count(
                userId, showHidden, keyword, academicYear, category, normalizedTags);
        return new ProjectPageResponse(items, total, limit, offset);
    }

    @Override
    @Transactional(readOnly = true)
    public ProjectResponse getProject(Long id, Authentication authentication) {
        Long userId = currentUserId(authentication);
        boolean admin = isAdmin(authentication);
        Project project = findAvailableProject(id);
        boolean canManage = canManage(project.getGroupId(), userId, admin);
        if ("hidden".equals(project.getVisibility()) && !canManage) {
            throw notFound(id);
        }
        return toResponse(project, userId, admin);
    }

    @Override
    @Transactional(readOnly = true)
    public List<ProjectGroupResponse> getAvailableGroups(Authentication authentication) {
        return projectRepository.findAvailableGroups(
                currentUserId(authentication), isAdmin(authentication));
    }

    @Override
    @Transactional
    public ProjectResponse create(ProjectCreateRequest request, Authentication authentication) {
        Long userId = currentUserId(authentication);
        boolean admin = isAdmin(authentication);
        requireActiveGroup(request.groupId());
        requireGroupMember(request.groupId(), userId, admin);
        if (projectRepository.findByGroupId(request.groupId()).isPresent()) {
            throw new DuplicateResourceException("このグループには既に研究データがあります。");
        }

        Project project = new Project();
        project.setGroupId(request.groupId());
        project.setTitle(request.title().trim());
        project.setSummary(normalizeOptionalText(request.summary()));
        project.setDetails(normalizeOptionalText(request.details()));
        project.setCategory(request.category().trim());
        project.setAcademicYear(request.academicYear());
        project.setStatus("planning");
        project.setVisibility("public");
        Long id;
        try {
            id = projectRepository.insert(project);
        } catch (DuplicateKeyException exception) {
            throw new DuplicateResourceException("このグループには既に研究データがあります。");
        }
        projectRepository.replaceTags(id, normalizeTags(request.tags()), userId);
        return getProject(id, authentication);
    }

    @Override
    @Transactional
    public ProjectResponse update(Long id, ProjectUpdateRequest request, Authentication authentication) {
        Long userId = currentUserId(authentication);
        boolean admin = isAdmin(authentication);
        Project project = findManageableProject(id, userId, admin);
        project.setTitle(request.title().trim());
        project.setSummary(normalizeOptionalText(request.summary()));
        project.setDetails(normalizeOptionalText(request.details()));
        project.setCategory(request.category().trim());
        project.setAcademicYear(request.academicYear());
        project.setStatus(normalizeStatus(request.status()));
        project.setVisibility(normalizeVisibility(request.visibility()));
        projectRepository.update(project);
        projectRepository.replaceTags(id, normalizeTags(request.tags()), userId);
        return getProject(id, authentication);
    }

    @Override
    @Transactional
    public ProjectResponse updateStatus(Long id, String status, Authentication authentication) {
        Long userId = currentUserId(authentication);
        boolean admin = isAdmin(authentication);
        Project project = findManageableProject(id, userId, admin);
        project.setStatus(normalizeStatus(status));
        projectRepository.update(project);
        return getProject(id, authentication);
    }

    @Override
    @Transactional
    public ProjectResponse updateVisibility(Long id, String visibility, Authentication authentication) {
        Long userId = currentUserId(authentication);
        boolean admin = isAdmin(authentication);
        Project project = findManageableProject(id, userId, admin);
        project.setVisibility(normalizeVisibility(visibility));
        projectRepository.update(project);
        return getProject(id, authentication);
    }

    @Override
    @Transactional
    public void delete(Long id, Authentication authentication) {
        Long userId = currentUserId(authentication);
        Project project = findManageableProject(id, userId, isAdmin(authentication));
        projectRepository.softDelete(project.getId());
    }

    private ProjectResponse toResponse(Project project, Long userId, boolean admin) {
        return projectMapper.toResponse(
                project,
                projectRepository.findTags(project.getId()),
                projectRepository.findMembers(project.getGroupId()),
                canManage(project.getGroupId(), userId, admin));
    }

    private Project findAvailableProject(Long id) {
        Project project = projectRepository.findById(id)
                .orElseThrow(() -> notFound(id));
        if ("deleted".equals(project.getStatus())) {
            throw notFound(id);
        }
        return project;
    }

    private Project findManageableProject(Long id, Long userId, boolean admin) {
        Project project = findAvailableProject(id);
        if (!canManage(project.getGroupId(), userId, admin)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                    "Only a member of this research group or an application administrator can manage it.");
        }
        return project;
    }

    private boolean canManage(Long groupId, Long userId, boolean admin) {
        return admin || groupMemberRepository.findRole(groupId, userId).isPresent();
    }

    private void requireGroupMember(Long groupId, Long userId, boolean admin) {
        if (!admin && groupMemberRepository.findRole(groupId, userId).isEmpty()) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                    "Only a member of this research group can create its research record.");
        }
    }

    private void requireActiveGroup(Long groupId) {
        if (!projectRepository.groupExists(groupId)) {
            throw new ResourceNotFoundException("Group not found. id=" + groupId);
        }
        if (!projectRepository.isActiveGroup(groupId)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Group is not active.");
        }
    }

    private Long currentUserId(Authentication authentication) {
        return userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new ResourceNotFoundException("Current user account not found."))
                .getId();
    }

    private boolean isAdmin(Authentication authentication) {
        return authentication.getAuthorities().stream()
                .anyMatch(authority -> "ROLE_ADMIN".equals(authority.getAuthority()));
    }

    private String normalizeStatus(String status) {
        String value = status == null ? "" : status.trim().toLowerCase(Locale.ROOT);
        if (!List.of("planning", "in_progress", "completed").contains(value)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "status must be planning, in_progress, or completed.");
        }
        return value;
    }

    private String normalizeVisibility(String visibility) {
        String value = visibility == null ? "" : visibility.trim().toLowerCase(Locale.ROOT);
        if (!List.of("public", "hidden").contains(value)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "visibility must be public or hidden.");
        }
        return value;
    }

    private String normalizeSort(String sort) {
        String value = sort == null ? "" : sort.trim();
        if (!List.of("academicYear", "title", "updatedAt").contains(value)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "sort must be academicYear, title, or updatedAt.");
        }
        return value;
    }

    private String normalizeDirection(String direction) {
        String value = direction == null ? "" : direction.trim().toLowerCase(Locale.ROOT);
        if (!List.of("asc", "desc").contains(value)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "direction must be asc or desc.");
        }
        return value.toUpperCase(Locale.ROOT);
    }

    private List<String> normalizeTags(List<String> tags) {
        if (tags == null) return List.of();
        Map<String, String> unique = new LinkedHashMap<>();
        for (String tag : tags) {
            if (tag == null || tag.isBlank()) continue;
            String value = tag.trim();
            if (value.length() > 10) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Tags must be 10 characters or fewer.");
            }
            unique.putIfAbsent(value.toLowerCase(Locale.ROOT), value);
        }
        if (unique.size() > 10) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "At most 10 tags are allowed.");
        }
        return new ArrayList<>(unique.values());
    }

    private String normalizeOptionalText(String value) {
        if (value == null || value.isBlank()) return null;
        return value.trim();
    }

    private ResourceNotFoundException notFound(Long id) {
        return new ResourceNotFoundException("Research not found. id=" + id);
    }
}
