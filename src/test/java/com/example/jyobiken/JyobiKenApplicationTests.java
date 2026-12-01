package com.example.jyobiken;

import static org.hamcrest.Matchers.containsString;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.security.test.web.servlet.response.SecurityMockMvcResultMatchers.authenticated;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;

import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;
import static org.springframework.security.test.web.servlet.response.SecurityMockMvcResultMatchers.unauthenticated;


import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

import com.example.jyobiken.user.repository.GroupMemberRepository;
import com.example.jyobiken.user.repository.GroupMembershipRepository;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.MockMvc;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.example.jyobiken.user.entity.GroupRole;


@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class JyobiKenApplicationTests {

    private static final String EMAIL = "login-test@example.com";
    private static final String ADMIN_EMAIL = "login-admin@example.com";
    private static final String GROUP_MEMBER_EMAIL = "group-member-test@example.com";
    private static final String PASSWORD = "ValidPassword123!";
    private final List<Long> testGroupIds = new ArrayList<>();

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private GroupMemberRepository groupMemberRepository;

    @Autowired
    private GroupMembershipRepository groupMembershipRepository;

    @BeforeEach
    void createLoginTestUser() {
        testGroupIds.clear();
        jdbcTemplate.update("DELETE FROM users WHERE email = ?", EMAIL);
        jdbcTemplate.update("DELETE FROM users WHERE email = ?", ADMIN_EMAIL);
        jdbcTemplate.update("DELETE FROM users WHERE email = ?", GROUP_MEMBER_EMAIL);
        jdbcTemplate.update(
                "INSERT INTO users (name, email, password_hash, department) VALUES (?, ?, ?, ?)",
                "Login Test",
                EMAIL,
                passwordEncoder.encode(PASSWORD),
                "情報システム科");
        jdbcTemplate.update(
                "INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, 'admin')",
                "Login Admin",
                ADMIN_EMAIL,
                passwordEncoder.encode(PASSWORD));
        jdbcTemplate.update(
                "INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)",
                "Group Member",
                GROUP_MEMBER_EMAIL,
                passwordEncoder.encode(PASSWORD));
    }

    @AfterEach
    void removeLoginTestUser() {
        testGroupIds.forEach(groupId -> {
            jdbcTemplate.update("DELETE FROM group_members WHERE group_id = ?", groupId);
            jdbcTemplate.update("DELETE FROM groups WHERE id = ?", groupId);
        });
        jdbcTemplate.update("DELETE FROM users WHERE email = ?", EMAIL);
        jdbcTemplate.update("DELETE FROM users WHERE email = ?", ADMIN_EMAIL);
        jdbcTemplate.update("DELETE FROM users WHERE email = ?", GROUP_MEMBER_EMAIL);
    }

    @Test
    void contextLoads() {
    }

    @Test
    void csrfEndpointReturnsTokenWithoutLogin() throws Exception {
        mockMvc.perform(get("/api/auth/csrf"))
                .andExpect(status().isOk())
                .andExpect(content().contentTypeCompatibleWith(
                        MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.headerName").value("X-CSRF-TOKEN"))
                .andExpect(jsonPath("$.parameterName").value("_csrf"))
                .andExpect(jsonPath("$.token").isNotEmpty());
    }

    @Test
    void validCredentialsReturnNoContent() throws Exception {
        mockMvc.perform(post("/api/auth/login")
                        .with(csrf())
                        .param("email", EMAIL)
                        .param("password", PASSWORD))
                .andExpect(status().isNoContent())
                .andExpect(authenticated().withUsername(EMAIL));
    }

    @Test
    void invalidCredentialsReturnUnauthorized() throws Exception {
        mockMvc.perform(post("/api/auth/login")
                        .with(csrf())
                        .param("email", EMAIL)
                        .param("password", "incorrect"))
                .andExpect(status().isUnauthorized())
                .andExpect(unauthenticated());
    }

    @Test
    void studentCannotManageUsers() throws Exception {
        mockMvc.perform(get("/api/users").with(user(EMAIL).roles("STUDENT")))
                .andExpect(status().isForbidden());
    }

    @Test
    void adminAccountManagementPageIsRestrictedToAdmins() throws Exception {
        mockMvc.perform(get("/admin-accounts.html").with(user(EMAIL).roles("STUDENT")))
                .andExpect(status().isForbidden());

        mockMvc.perform(get("/admin-accounts.html").with(user(ADMIN_EMAIL).roles("ADMIN")))
                .andExpect(status().isOk())
                .andExpect(content().string(containsString("アカウント管理")))
                .andExpect(content().string(containsString("name=\"_csrf\"")));
    }

    @Test
    void adminCanChangeUserAccessAndTheChangeIsAudited() throws Exception {
        Long userId = testUserId();
        mockMvc.perform(patch("/api/users/{id}/access", userId)
                        .with(user(ADMIN_EMAIL).roles("ADMIN"))
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"studentStage":"RESEARCH","userRole":"STUDENT","accountStatus":"ACTIVE","expiresAt":null}
                                """))
                .andExpect(status().isOk())
                .andExpect(content().string(containsString("\"studentStage\":\"RESEARCH\"")));

        assertEquals(
                "research",
                jdbcTemplate.queryForObject(
                        "SELECT student_stage FROM users WHERE email = ?",
                        String.class,
                        EMAIL));
        assertEquals(
                1,
                jdbcTemplate.queryForObject(
                        "SELECT COUNT(*) FROM admin_audit_log WHERE action = 'USER_ACCESS_CHANGED' AND target_id = ?",
                        Integer.class,
                        userId));
    }

    @Test
    void suspendedAccountCannotLogIn() throws Exception {
        jdbcTemplate.update("UPDATE users SET status = 'suspended' WHERE email = ?", EMAIL);

        mockMvc.perform(post("/api/auth/login")
                        .with(csrf())
                        .param("email", EMAIL)
                        .param("password", PASSWORD))
                .andExpect(status().isUnauthorized())
                .andExpect(unauthenticated());
    }

    @Test
    void expiredAccountCannotLogIn() throws Exception {
        jdbcTemplate.update(
                "UPDATE users SET student_stage = 'graduated', expires_at = ? WHERE email = ?",
                LocalDate.now().minusDays(1),
                EMAIL);

        mockMvc.perform(post("/api/auth/login")
                        .with(csrf())
                        .param("email", EMAIL)
                        .param("password", PASSWORD))
                .andExpect(status().isUnauthorized())
                .andExpect(unauthenticated());
    }

    @Test
    void publicRegistrationCannotAssignAdminRole() throws Exception {
        String newEmail = "registration-" + UUID.randomUUID() + "@morijyobi.ac.jp";
        mockMvc.perform(post("/api/auth/register")
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name":"New Student","department":"情報システム科","schoolYear":1,
                                 "email":"%s","password":"ValidPassword123!","passwordConfirm":"ValidPassword123!",
                                 "productionEnrolled":true}
                                """.formatted(newEmail)))
                .andExpect(status().isCreated());

        assertEquals(
                "student",
                jdbcTemplate.queryForObject(
                        "SELECT role FROM users WHERE email = ?",
                        String.class,
                        newEmail));
        jdbcTemplate.update(
                "DELETE FROM production_enrollments WHERE user_id = (SELECT id FROM users WHERE email = ?)",
                newEmail);
        jdbcTemplate.update("DELETE FROM users WHERE email = ?", newEmail);
    }

    @Test // アカウントが停止状態の時のテスト
    void activeSessionIsInvalidatedWhenAccountIsSuspended() throws Exception {
        MvcResult loginResult = mockMvc.perform(post("/api/auth/login")
                        .with(csrf())
                        .param("email", EMAIL)
                        .param("password", PASSWORD))
                .andExpect(status().isNoContent())
                .andReturn();
        MockHttpSession session = (MockHttpSession) loginResult.getRequest().getSession(false);
        assertNotNull(session);

        jdbcTemplate.update("UPDATE users SET status = 'suspended' WHERE email = ?", EMAIL);

        mockMvc.perform(get("/api/me").session(session))
                .andExpect(status().isUnauthorized())
                .andExpect(unauthenticated());

        assertTrue(session.isInvalid());
    }

    @Test
    void lastActiveAdminCannotBeSuspended() throws Exception {
        mockMvc.perform(patch("/api/users/{id}/access", testAdminId())
                        .with(user(ADMIN_EMAIL).roles("ADMIN"))
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"studentStage":null,"userRole":"ADMIN","accountStatus":"SUSPENDED","expiresAt":null}
                                """))
                .andExpect(status().isConflict());
    }

    @Test
    void groupRoleIsStoredLowercaseAndReadAsEnum() {
        String groupName = "role-test-" + UUID.randomUUID();
        jdbcTemplate.update("INSERT INTO groups (name, created_by) VALUES (?, ?)", groupName, testUserId());
        Long groupId = jdbcTemplate.queryForObject(
                "SELECT id FROM groups WHERE name = ?",
                Long.class,
                groupName);
        testGroupIds.add(groupId);
        Long userId = jdbcTemplate.queryForObject(
                "SELECT id FROM users WHERE email = ?",
                Long.class,
                EMAIL);

        groupMembershipRepository.addMember(groupId, userId, GroupRole.LEADER);

        assertEquals(
                "leader",
                jdbcTemplate.queryForObject(
                        "SELECT role FROM group_members WHERE group_id = ? AND user_id = ?",
                        String.class,
                        groupId,
                        userId));
        assertEquals(
                GroupRole.LEADER,
                groupMembershipRepository.findRole(groupId, userId).orElseThrow());
        assertEquals(
                GroupRole.LEADER,
                groupMembershipRepository.findByUserId(userId).get(0).role());

        groupMembershipRepository.updateRole(groupId, userId, GroupRole.MEMBER);
        assertEquals(
                "member",
                jdbcTemplate.queryForObject(
                        "SELECT role FROM group_members WHERE group_id = ? AND user_id = ?",
                        String.class,
                        groupId,
                        userId));
    }

    @Test
    void groupCreatorBecomesItsLeader() throws Exception {
        String groupName = "new-" + UUID.randomUUID();

        mockMvc.perform(post("/api/groups")
                        .with(user(EMAIL).roles("STUDENT"))
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name":"%s","description":"Created in test"}
                                """.formatted(groupName)))
                .andExpect(status().isOk());

        Long groupId = jdbcTemplate.queryForObject(
                "SELECT id FROM groups WHERE name = ?",
                Long.class,
                groupName);
        testGroupIds.add(groupId);
        assertEquals(
                testUserId(),
                jdbcTemplate.queryForObject(
                        "SELECT created_by FROM groups WHERE id = ?", Long.class, groupId));
        assertEquals(
                GroupRole.LEADER,
                groupMembershipRepository.findRole(groupId, testUserId()).orElseThrow());
    }

    @Test
    void groupLeaderCanAddMembersButRegularMembersCannot() throws Exception {
        Long groupId = createGroupWithRole(GroupRole.LEADER);
        groupMembershipRepository.addMember(groupId, groupMemberId(), GroupRole.MEMBER);

        mockMvc.perform(post("/api/group-memberships/{groupId}", groupId)
                        .with(user(EMAIL).roles("STUDENT"))
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"userId":%d,"role":"MEMBER"}
                                """.formatted(testAdminId())))
                .andExpect(status().isOk());

        assertEquals(
                GroupRole.MEMBER,
                groupMembershipRepository.findRole(groupId, testAdminId()).orElseThrow());

        mockMvc.perform(post("/api/group-memberships/{groupId}", groupId)
                        .with(user(GROUP_MEMBER_EMAIL).roles("STUDENT"))
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"userId":%d,"role":"MEMBER"}
                                """.formatted(testUserId())))
                .andExpect(status().isForbidden());
    }

    @Test
    void applicationAdminCanAssignGroupAdminRole() throws Exception {
        Long groupId = createGroupWithRole(GroupRole.LEADER);

        mockMvc.perform(post("/api/group-memberships/{groupId}", groupId)
                        .with(user(ADMIN_EMAIL).roles("ADMIN"))
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"userId":%d,"role":"ADMIN"}
                                """.formatted(groupMemberId())))
                .andExpect(status().isOk());

        assertEquals(
                GroupRole.ADMIN,
                groupMembershipRepository.findRole(groupId, groupMemberId()).orElseThrow());
    }

    @Test
    void groupAdministratorCanManageGroupButCannotGrantAdministratorRole() throws Exception {
        Long groupId = createGroupWithRole(GroupRole.ADMIN);

        mockMvc.perform(put("/api/groups/{id}", groupId)
                        .with(user(EMAIL).roles("STUDENT"))
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name":"managed-group","description":"Updated by group admin"}
                                """))
                .andExpect(status().isOk());

        mockMvc.perform(post("/api/group-memberships/{groupId}", groupId)
                        .with(user(EMAIL).roles("STUDENT"))
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"userId":%d,"role":"ADMIN"}
                                """.formatted(groupMemberId())))
                .andExpect(status().isForbidden());
    }

    @Test
    void lastLeaderCannotLeaveGroup() throws Exception {
        Long groupId = createGroupWithRole(GroupRole.LEADER);

        mockMvc.perform(delete("/api/group-memberships/{groupId}/{userId}", groupId, testUserId())
                        .with(user(EMAIL).roles("STUDENT"))
                        .with(csrf()))
                .andExpect(status().isConflict());

        assertEquals(1, groupMembershipRepository.countLeaders(groupId));
    }

    @Test
    void endedGroupRejectsMembershipChanges() throws Exception {
        Long groupId = createGroupWithRole(GroupRole.LEADER);

        mockMvc.perform(post("/api/groups/{id}/end", groupId)
                        .with(user(EMAIL).roles("STUDENT"))
                        .with(csrf()))
                .andExpect(status().isOk());

        assertEquals(
                "ended",
                jdbcTemplate.queryForObject(
                        "SELECT status FROM groups WHERE id = ?", String.class, groupId));

        mockMvc.perform(post("/api/group-memberships/{groupId}", groupId)
                        .with(user(EMAIL).roles("STUDENT"))
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"userId":%d,"role":"MEMBER"}
                                """.formatted(testAdminId())))
                .andExpect(status().isConflict());
    }

    @Test
    void deletingGroupKeepsItsHistoryAsSoftDeleted() throws Exception {
        Long groupId = createGroupWithRole(GroupRole.LEADER);

        mockMvc.perform(delete("/api/groups/{id}", groupId)
                        .with(user(EMAIL).roles("STUDENT"))
                        .with(csrf()))
                .andExpect(status().isOk());

        assertEquals(
                "deleted",
                jdbcTemplate.queryForObject(
                        "SELECT status FROM groups WHERE id = ?", String.class, groupId));
        assertEquals(
                0,
                jdbcTemplate.queryForObject(
                        "SELECT COUNT(*) FROM groups WHERE id = ? AND status <> 'deleted'",
                        Integer.class,
                        groupId));
    }

    @Test
    void currentUserEndpointShowsAccountTypeAndGroupRole() throws Exception {
        String groupName = "current-user-" + UUID.randomUUID();
        jdbcTemplate.update("INSERT INTO groups (name, created_by) VALUES (?, ?)", groupName, testUserId());
        Long groupId = jdbcTemplate.queryForObject(
                "SELECT id FROM groups WHERE name = ?",
                Long.class,
                groupName);
        testGroupIds.add(groupId);
        groupMemberRepository.addMember(groupId, testUserId(), GroupRole.LEADER);

        mockMvc.perform(get("/api/me").with(user(EMAIL).roles("STUDENT")))
                .andExpect(status().isOk())
                .andExpect(content().string(containsString("\"role\":\"STUDENT\"")))
                .andExpect(content().string(containsString("\"role\":\"LEADER\"")))
                .andExpect(content().string(containsString(groupName)));
    }

    @Test
    void currentUserRequiesLogin() throws Exception {
        mockMvc.perform(get("/api/me"))
                .andExpect(status().isUnauthorized())
                .andExpect(unauthenticated());
    }

    @Test
    void logoutInvalidatesSession() throws Exception {
        // ログインの結果
        MvcResult loginResult = mockMvc.perform(post("/api/auth/login")
                .with(csrf())
                .param("email", EMAIL)
                .param("password", PASSWORD))
                        .andExpect(status().isNoContent())
                                .andExpect(authenticated().withUsername(EMAIL))
                                        .andReturn();

        // ログイン時のセッションを取得する。
        MockHttpSession session = (MockHttpSession) loginResult.getRequest().getSession(false);
        assertNotNull(session);

        // 同セッションでログアウトする。
        mockMvc.perform(post("/api/auth/logout")
                .session(session)
                .with(csrf()))
                .andExpect(status().isNoContent())
                .andExpect(unauthenticated())
                .andExpect(cookie().maxAge("JSESSIONID", 0));

        assertTrue(session.isInvalid());
    }

    private Long testUserId() {
        return jdbcTemplate.queryForObject(
                "SELECT id FROM users WHERE email = ?",
                Long.class,
                EMAIL);
    }

    private Long testAdminId() {
        return jdbcTemplate.queryForObject(
                "SELECT id FROM users WHERE email = ?",
                Long.class,
                ADMIN_EMAIL);
    }

    private Long groupMemberId() {
        return jdbcTemplate.queryForObject(
                "SELECT id FROM users WHERE email = ?",
                Long.class,
                GROUP_MEMBER_EMAIL);
    }

    private Long createGroupWithRole(GroupRole role) {
        String groupName = "g-" + UUID.randomUUID();
        jdbcTemplate.update(
                "INSERT INTO groups (name, created_by) VALUES (?, ?)",
                groupName,
                testUserId());
        Long groupId = jdbcTemplate.queryForObject(
                "SELECT id FROM groups WHERE name = ?",
                Long.class,
                groupName);
        testGroupIds.add(groupId);
        groupMembershipRepository.addMember(groupId, testUserId(), role);
        return groupId;
    }
}
