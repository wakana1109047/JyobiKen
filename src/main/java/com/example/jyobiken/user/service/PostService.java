package com.example.jyobiken.user.service;

import com.example.jyobiken.user.dto.PostCreateRequest;
import com.example.jyobiken.user.dto.PostResponse;
import com.example.jyobiken.user.dto.PostUpdateRequest;
import com.example.jyobiken.user.exception.ResourceNotFoundException;
import com.example.jyobiken.user.repository.PostRepository;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class PostService {
    private final PostRepository postRepository;
    private final GroupAuthorizationService authorizationService;
    private final JdbcTemplate jdbcTemplate;

    public PostService(PostRepository postRepository,
                       GroupAuthorizationService authorizationService,
                       JdbcTemplate jdbcTemplate) {
        this.postRepository = postRepository;
        this.authorizationService = authorizationService;
        this.jdbcTemplate = jdbcTemplate;
    }

    public List<PostResponse> timeline(Authentication authentication, String keyword) {
        Long userId = authorizationService.currentUserId(authentication);
        return postRepository.timeline(userId, keyword);
    }

    public List<PostResponse> mine(Authentication authentication) {
        Long userId = authorizationService.currentUserId(authentication);
        return postRepository.mine(userId);
    }

    public PostResponse findById(Long id, Authentication authentication) {
        Long userId = authorizationService.currentUserId(authentication);
        return postRepository.findById(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Post not found. id=" + id));
    }

    public PostResponse create(PostCreateRequest request, Authentication authentication) {
        String status = normalizeStatus(request.status());
        Long userId = authorizationService.currentUserId(authentication);
        Long projectId = resolveProjectId(request.projectId(), request.groupId(), authentication);
        requireProjectMember(projectId, userId, authentication);

        Long id = postRepository.insert(
                projectId,
                userId,
                request.title().trim(),
                request.content().trim(),
                status);
        return postRepository.findById(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Post not found. id=" + id));
    }

    public PostResponse update(Long id, PostUpdateRequest request, Authentication authentication) {
        PostResponse post = postRepository.findById(id, authorizationService.currentUserId(authentication))
                .orElseThrow(() -> new ResourceNotFoundException("Post not found. id=" + id));
        requirePostManager(post, authentication);

        String status = normalizeStatus(request.status());
        postRepository.update(id, request.title().trim(), request.content().trim(), status);
        return postRepository.findById(id, authorizationService.currentUserId(authentication))
                .orElseThrow(() -> new ResourceNotFoundException("Post not found. id=" + id));
    }

    public void delete(Long id, Authentication authentication) {
        PostResponse post = postRepository.findById(id, authorizationService.currentUserId(authentication))
                .orElseThrow(() -> new ResourceNotFoundException("Post not found. id=" + id));
        requirePostManager(post, authentication);
        postRepository.delete(id);
    }

    private Long resolveProjectId(Long projectId, Long groupId, Authentication authentication) {
        if (projectId != null) {
            Long count = jdbcTemplate.queryForObject(
                    "SELECT COUNT(*) FROM projects WHERE id=?",
                    Long.class, projectId);
            if (count == null || count == 0) {
                throw new ResourceNotFoundException("Project not found. id=" + projectId);
            }
            return projectId;
        }
        if (groupId == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "projectId or groupId is required.");
        }
        authorizationService.requireMembershipRole(groupId, authorizationService.currentUserId(authentication));
        authorizationService.requireActiveGroup(groupId);
        return postRepository.findProjectIdByGroupId(groupId)
                .orElseGet(() -> postRepository.createProjectForGroup(groupId, "研究プロジェクト"));
    }

    private void requireProjectMember(Long projectId, Long userId, Authentication authentication) {
        if (authorizationService.isApplicationAdmin(authentication)) {
            return;
        }
        Long groupId = jdbcTemplate.queryForObject(
                "SELECT group_id FROM projects WHERE id=?",
                Long.class, projectId);
        authorizationService.requireMembershipRole(groupId, userId);
    }

    private void requirePostManager(PostResponse post, Authentication authentication) {
        Long userId = authorizationService.currentUserId(authentication);
        if (authorizationService.isApplicationAdmin(authentication) || post.authorId().equals(userId)) {
            return;
        }

        Long groupId = jdbcTemplate.queryForObject(
                "SELECT group_id FROM projects WHERE id=?",
                Long.class, post.projectId());
        authorizationService.requireGroupManager(authentication, groupId);
    }

    private String normalizeStatus(String status) {
        if (status == null || status.isBlank() || "draft".equalsIgnoreCase(status)) {
            return "draft";
        }
        if ("published".equalsIgnoreCase(status)) {
            return "published";
        }
        throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                "status must be draft or published.");
    }
}
