package com.example.jyobiken;

import com.jayway.jsonpath.JsonPath;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.test.web.servlet.MockMvc;

import java.util.UUID;
import java.util.ArrayList;
import java.util.List;

import static org.hamcrest.Matchers.hasSize;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class ProjectApiTests {
    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private JdbcTemplate jdbcTemplate;

    private final String suffix = UUID.randomUUID().toString();
    private String ownerEmail;
    private String otherEmail;
    private String adminEmail;
    private Long ownerId;
    private Long otherId;
    private Long adminId;
    private Long groupId;
    private final List<Long> groupIds = new ArrayList<>();

    @BeforeEach
    void setUp() {
        ownerEmail = "project-owner-" + suffix + "@example.test";
        otherEmail = "project-other-" + suffix + "@example.test";
        adminEmail = "project-admin-" + suffix + "@example.test";
        ownerId = insertUser(ownerEmail, "student");
        otherId = insertUser(otherEmail, "student");
        adminId = insertUser(adminEmail, "admin");
        jdbcTemplate.update(
                "INSERT INTO groups (name, created_by, status) VALUES (?, ?, 'active')",
                "project-group-" + suffix,
                ownerId);
        groupId = jdbcTemplate.queryForObject(
                "SELECT id FROM groups WHERE name = ?",
                Long.class,
                "project-group-" + suffix);
        groupIds.add(groupId);
        jdbcTemplate.update(
                "INSERT INTO group_members(group_id, user_id, role) VALUES (?, ?, 'member')",
                groupId, ownerId);
    }

    @AfterEach
    void tearDown() {
        for (Long id : groupIds) {
            jdbcTemplate.update(
                    "DELETE FROM project_tags WHERE project_id IN (SELECT id FROM projects WHERE group_id = ?)",
                    id);
            jdbcTemplate.update(
                    "DELETE FROM posts WHERE project_id IN (SELECT id FROM projects WHERE group_id = ?)",
                    id);
            jdbcTemplate.update("DELETE FROM projects WHERE group_id = ?", id);
            jdbcTemplate.update("DELETE FROM group_members WHERE group_id = ?", id);
            jdbcTemplate.update("DELETE FROM groups WHERE id = ?", id);
        }
        if (ownerId == null) return;
        jdbcTemplate.update("DELETE FROM tags WHERE created_by_user_id IN (?, ?, ?)", ownerId, otherId, adminId);
        jdbcTemplate.update("DELETE FROM users WHERE id IN (?, ?, ?)", ownerId, otherId, adminId);
    }

    @Test
    void createsListsSearchesAndRetrievesResearch() throws Exception {
        Long projectId = createProject(
                "Z research", "地域防災の情報共有", "スマートフォン向けの研究内容", "生活支援", 2027, "防災");
        Long secondGroupId = createGroup("second-project-group-" + suffix);
        createProject(secondGroupId, "A research", "Shared record", "Other details", "研究システム", 2028, "AI");

        mockMvc.perform(get("/api/projects")
                        .with(user(ownerEmail).roles("STUDENT"))
                        .param("keyword", "防災")
                        .param("academicYear", "2027")
                        .param("category", "生活支援")
                        .param("tags", "防災")
                        .param("sort", "title")
                        .param("direction", "asc")
                        .param("limit", "1")
                        .param("offset", "0"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.total").value(1))
                .andExpect(jsonPath("$.items", hasSize(1)))
                .andExpect(jsonPath("$.items[0].title").value("Z research"))
                .andExpect(jsonPath("$.items[0].tags[0]").value("防災"))
                .andExpect(jsonPath("$.limit").value(1));

        mockMvc.perform(get("/api/projects")
                        .with(user(ownerEmail).roles("STUDENT"))
                        .param("sort", "title")
                        .param("direction", "asc")
                        .param("limit", "1")
                        .param("offset", "0"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.total").value(2))
                .andExpect(jsonPath("$.items", hasSize(1)))
                .andExpect(jsonPath("$.items[0].title").value("A research"));

        mockMvc.perform(get("/api/projects")
                        .with(user(ownerEmail).roles("STUDENT"))
                        .param("sort", "title")
                        .param("direction", "asc")
                        .param("limit", "1")
                        .param("offset", "1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items", hasSize(1)))
                .andExpect(jsonPath("$.items[0].title").value("Z research"));

        mockMvc.perform(get("/api/projects")
                        .with(user(otherEmail).roles("STUDENT"))
                        .param("keyword", "防災"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.total").value(1));

        mockMvc.perform(get("/api/projects/{id}", projectId)
                        .with(user(otherEmail).roles("STUDENT")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title").value("Z research"));
    }

    @Test
    void groupMemberCanUpdateAndManageVisibilityAndCompletionButOthersCannot() throws Exception {
        Long projectId = createProject("研究A", "概要", "詳細", "研究システム", 2028, "AI");

        mockMvc.perform(put("/api/projects/{id}", projectId)
                        .with(user(otherEmail).roles("STUDENT"))
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(updateBody("研究B", "completed", "public")))
                .andExpect(status().isForbidden());

        mockMvc.perform(put("/api/projects/{id}", projectId)
                        .with(user(ownerEmail).roles("STUDENT"))
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(updateBody("研究B", "completed", "hidden")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title").value("研究B"))
                .andExpect(jsonPath("$.status").value("completed"))
                .andExpect(jsonPath("$.visibility").value("hidden"));

        mockMvc.perform(get("/api/projects/{id}", projectId)
                        .with(user(otherEmail).roles("STUDENT")))
                .andExpect(status().isNotFound());

        mockMvc.perform(get("/api/projects/{id}", projectId)
                        .with(user(ownerEmail).roles("STUDENT")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.canManage").value(true));

        mockMvc.perform(patch("/api/projects/{id}/status", projectId)
                        .with(user(ownerEmail).roles("STUDENT"))
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"status":"in_progress"}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("in_progress"));

        mockMvc.perform(delete("/api/projects/{id}", projectId)
                        .with(user(ownerEmail).roles("STUDENT"))
                        .with(csrf()))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/api/projects/{id}", projectId)
                        .with(user(ownerEmail).roles("STUDENT")))
                .andExpect(status().isNotFound());
    }

    @Test
    void applicationAdminCanManageProjectsOutsideTheirGroups() throws Exception {
        Long projectId = createProject("管理対象", "概要", "詳細", "その他", 2029, "管理");

        mockMvc.perform(patch("/api/projects/{id}/visibility", projectId)
                        .with(user(adminEmail).roles("ADMIN"))
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"visibility":"hidden"}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.visibility").value("hidden"))
                .andExpect(jsonPath("$.canManage").value(true));

        mockMvc.perform(get("/api/projects")
                        .with(user(adminEmail).roles("ADMIN"))
                        .param("includeHidden", "true"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items", hasSize(1)));
    }

    @Test
    void updatesCurrentUsersProfileAndReturnsItOnReload() throws Exception {
        String updatedEmail = "updated-" + suffix + "@example.test";
        String username = "owner_" + suffix.replace("-", "").substring(0, 20);

        var updateResult = mockMvc.perform(put("/api/me")
                        .with(user(ownerEmail).roles("STUDENT"))
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "更新後の名前",
                                  "username": "%s",
                                  "email": "%s",
                                  "introduction": "自己紹介を更新しました",
                                  "profileImage": "data:image/png;base64,aGVsbG8="
                                }
                                """.formatted(username, updatedEmail)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("更新後の名前"))
                .andExpect(jsonPath("$.username").value(username))
                .andExpect(jsonPath("$.email").value(updatedEmail))
                .andExpect(jsonPath("$.introduction").value("自己紹介を更新しました"))
                .andExpect(jsonPath("$.profileImage").value("data:image/png;base64,aGVsbG8="))
                .andReturn();

        MockHttpSession session = (MockHttpSession) updateResult.getRequest().getSession(false);
        mockMvc.perform(get("/api/me").session(session))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.account.name").value("更新後の名前"))
                .andExpect(jsonPath("$.account.username").value(username))
                .andExpect(jsonPath("$.account.introduction").value("自己紹介を更新しました"))
                .andExpect(jsonPath("$.account.profileImage").value("data:image/png;base64,aGVsbG8="));

        mockMvc.perform(get("/api/me")
                        .with(user(otherEmail).roles("STUDENT")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.account.name").value("Research User"))
                .andExpect(jsonPath("$.account.username").doesNotExist());
    }

    @Test
    void myPostsReturnsOnlyPostsAuthoredByTheCurrentUser() throws Exception {
        jdbcTemplate.update(
                "INSERT INTO projects (group_id, title, academic_year) VALUES (?, ?, ?)",
                groupId, "Diary test project", 2028);
        Long projectId = jdbcTemplate.queryForObject(
                "SELECT id FROM projects WHERE group_id = ?", Long.class, groupId);
        jdbcTemplate.update(
                "INSERT INTO posts (project_id, created_by_user_id, title, content, status) "
                        + "VALUES (?, ?, ?, ?, 'published'), (?, ?, ?, ?, 'published')",
                projectId, ownerId, "My diary", "My diary content",
                projectId, otherId, "Other diary", "Other diary content");

        mockMvc.perform(get("/api/posts/mine")
                        .with(user(ownerEmail).roles("STUDENT")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].title").value("My diary"))
                .andExpect(jsonPath("$[0].authorId").value(ownerId));
    }

    private Long createProject(
            String title,
            String summary,
            String details,
            String category,
            int year,
            String tag) throws Exception {
        return createProject(groupId, title, summary, details, category, year, tag);
    }

    private Long createProject(
            Long targetGroupId,
            String title,
            String summary,
            String details,
            String category,
            int year,
            String tag) throws Exception {
        var result = mockMvc.perform(post("/api/projects")
                        .with(user(ownerEmail).roles("STUDENT"))
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "groupId": %d,
                                  "title": "%s",
                                  "summary": "%s",
                                  "details": "%s",
                                  "category": "%s",
                                  "academicYear": %d,
                                  "tags": ["%s"]
                                }
                                """.formatted(targetGroupId, title, summary, details, category, year, tag)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.groupId").value(targetGroupId))
                .andReturn();
        Number id = JsonPath.read(result.getResponse().getContentAsString(), "$.id");
        return id.longValue();
    }

    private Long createGroup(String name) {
        jdbcTemplate.update("INSERT INTO groups (name, created_by, status) VALUES (?, ?, 'active')", name, ownerId);
        Long id = jdbcTemplate.queryForObject("SELECT id FROM groups WHERE name = ?", Long.class, name);
        groupIds.add(id);
        jdbcTemplate.update("INSERT INTO group_members(group_id, user_id, role) VALUES (?, ?, 'leader')", id, ownerId);
        return id;
    }

    private String updateBody(String title, String status, String visibility) {
        return """
                {
                  "title": "%s",
                  "summary": "更新概要",
                  "details": "更新内容",
                  "category": "研究システム",
                  "academicYear": 2028,
                  "status": "%s",
                  "visibility": "%s",
                  "tags": ["更新"]
                }
                """.formatted(title, status, visibility);
    }

    private Long insertUser(String email, String role) {
        jdbcTemplate.update(
                "INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, 'unused', ?)",
                "Research User",
                email,
                role);
        return jdbcTemplate.queryForObject("SELECT id FROM users WHERE email = ?", Long.class, email);
    }
}
