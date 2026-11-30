package com.example.jyobiken.user.service;

import com.example.jyobiken.user.entity.GroupRole;
import com.example.jyobiken.user.entity.GroupStatus;
import com.example.jyobiken.user.exception.ResourceNotFoundException;
import com.example.jyobiken.user.repository.GroupMembershipRepository;
import com.example.jyobiken.user.repository.UserRepository;
import org.springframework.dao.EmptyResultDataAccessException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class GroupAuthorizationService {
    private final JdbcTemplate jdbcTemplate;
    private final GroupMembershipRepository groupMembershipRepository;
    private final UserRepository userRepository;

    public GroupAuthorizationService(
            JdbcTemplate jdbcTemplate,
            GroupMembershipRepository groupMembershipRepository,
            UserRepository userRepository) {
        this.jdbcTemplate = jdbcTemplate;
        this.groupMembershipRepository = groupMembershipRepository;
        this.userRepository = userRepository;
    }

    public Long currentUserId(Authentication authentication) {
        return userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new ResourceNotFoundException("Current user account not found."))
                .getId();
    }

    public boolean isApplicationAdmin(Authentication authentication) {
        return authentication.getAuthorities().stream()
                .anyMatch(authority -> authority.getAuthority().equals("ROLE_ADMIN"));
    }

    public GroupStatus requireGroup(Long groupId) {
        GroupStatus status;
        try {
            status = GroupStatus.fromValue(jdbcTemplate.queryForObject(
                    "SELECT status FROM research_group WHERE id = ?",
                    String.class,
                    groupId));
        } catch (EmptyResultDataAccessException exception) {
            throw new ResourceNotFoundException("Group not found. id=" + groupId);
        }
        if (status == GroupStatus.DELETED) {
            throw new ResourceNotFoundException("Group not found. id=" + groupId);
        }
        return status;
    }

    public void lockGroup(Long groupId) {
        jdbcTemplate.queryForList(
                "SELECT id FROM research_group WHERE id = ? FOR UPDATE",
                Long.class,
                groupId);
    }

    public GroupRole requireMembershipRole(Long groupId, Long userId) {
        return groupMembershipRepository.findRole(groupId, userId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.FORBIDDEN, "You are not a member of this group."));
    }

    public void requireGroupManager(Authentication authentication, Long groupId) {
        requireGroup(groupId);
        if (isApplicationAdmin(authentication)) {
            return;
        }
        GroupRole role = requireMembershipRole(groupId, currentUserId(authentication));
        if (role != GroupRole.LEADER && role != GroupRole.ADMIN) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN, "Group leader or group administrator role is required.");
        }
    }

    public void requireActiveGroup(Long groupId) {
        if (requireGroup(groupId) != GroupStatus.ACTIVE) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Group is not active.");
        }
    }
}
