package com.example.jyobiken.project.repository;

import com.example.jyobiken.project.dto.ProjectGroupResponse;
import com.example.jyobiken.project.dto.ProjectMemberResponse;
import com.example.jyobiken.project.entity.Project;
import com.example.jyobiken.user.entity.GroupRole;
import org.springframework.jdbc.core.BeanPropertyRowMapper;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.stereotype.Repository;

import java.sql.PreparedStatement;
import java.sql.Statement;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

@Repository
public class ProjectRepository {
    private final JdbcTemplate jdbcTemplate;

    public ProjectRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public List<Project> findAll(
            Long userId,
            boolean includeHidden,
            String keyword,
            Integer academicYear,
            String category,
            List<String> tags,
            String sort,
            String direction,
            int limit,
            int offset) {
        QueryParts query = queryParts(userId, includeHidden, keyword, academicYear, category, tags);
        String orderColumn = switch (sort) {
            case "title" -> "p.title";
            case "updatedAt" -> "p.updated_at";
            default -> "p.academic_year";
        };
        String sql = """
                SELECT p.id, p.group_id, g.name AS group_name, p.title, p.summary,
                       p.details, p.category, p.academic_year, p.status, p.visibility,
                       p.created_at, p.updated_at, p.completed_at
                FROM projects p
                JOIN groups g ON g.id = p.group_id
                WHERE %s
                ORDER BY %s %s, p.id DESC
                LIMIT ? OFFSET ?
                """.formatted(query.where(), orderColumn, direction);
        List<Object> args = new ArrayList<>(query.args());
        args.add(limit);
        args.add(offset);
        return jdbcTemplate.query(sql, BeanPropertyRowMapper.newInstance(Project.class), args.toArray());
    }

    public long count(
            Long userId,
            boolean includeHidden,
            String keyword,
            Integer academicYear,
            String category,
            List<String> tags) {
        QueryParts query = queryParts(userId, includeHidden, keyword, academicYear, category, tags);
        Long count = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM projects p JOIN groups g ON g.id = p.group_id WHERE " + query.where(),
                Long.class,
                query.args().toArray());
        return count == null ? 0 : count;
    }

    public Optional<Project> findById(Long id) {
        return jdbcTemplate.query(
                """
                SELECT p.id, p.group_id, g.name AS group_name, p.title, p.summary,
                       p.details, p.category, p.academic_year, p.status, p.visibility,
                       p.created_at, p.updated_at, p.completed_at
                FROM projects p
                JOIN groups g ON g.id = p.group_id
                WHERE p.id = ?
                """,
                BeanPropertyRowMapper.newInstance(Project.class),
                id).stream().findFirst();
    }

    public Optional<Project> findByGroupId(Long groupId) {
        return jdbcTemplate.query(
                """
                SELECT p.id, p.group_id, g.name AS group_name, p.title, p.summary,
                       p.details, p.category, p.academic_year, p.status, p.visibility,
                       p.created_at, p.updated_at, p.completed_at
                FROM projects p
                JOIN groups g ON g.id = p.group_id
                WHERE p.group_id = ?
                """,
                BeanPropertyRowMapper.newInstance(Project.class),
                groupId).stream().findFirst();
    }

    public boolean isActiveGroup(Long groupId) {
        return Boolean.TRUE.equals(jdbcTemplate.queryForObject(
                "SELECT EXISTS(SELECT 1 FROM groups WHERE id = ? AND LOWER(status) = 'active')",
                Boolean.class,
                groupId));
    }

    public boolean groupExists(Long groupId) {
        return Boolean.TRUE.equals(jdbcTemplate.queryForObject(
                "SELECT EXISTS(SELECT 1 FROM groups WHERE id = ?)",
                Boolean.class,
                groupId));
    }

    public List<ProjectGroupResponse> findAvailableGroups(Long userId, boolean isAdmin) {
        String sql = isAdmin
                ? """
                  SELECT g.id, g.name
                  FROM groups g
                  WHERE LOWER(g.status) = 'active'
                    AND NOT EXISTS (SELECT 1 FROM projects p WHERE p.group_id = g.id)
                  ORDER BY g.name
                  """
                : """
                  SELECT g.id, g.name
                  FROM groups g
                  JOIN group_members gm ON gm.group_id = g.id
                  WHERE gm.user_id = ? AND LOWER(g.status) = 'active'
                    AND NOT EXISTS (SELECT 1 FROM projects p WHERE p.group_id = g.id)
                  ORDER BY g.name
                  """;
        if (isAdmin) {
            return jdbcTemplate.query(sql, (rs, row) ->
                    new ProjectGroupResponse(rs.getLong("id"), rs.getString("name")));
        }
        return jdbcTemplate.query(sql, (rs, row) ->
                new ProjectGroupResponse(rs.getLong("id"), rs.getString("name")), userId);
    }

    public List<String> findTags(Long projectId) {
        return jdbcTemplate.query(
                """
                SELECT t.name
                FROM project_tags pt
                JOIN tags t ON t.id = pt.tag_id
                WHERE pt.project_id = ?
                ORDER BY t.name
                """,
                (rs, row) -> rs.getString("name"),
                projectId);
    }

    public Map<Long, List<String>> findTagsByProjectIds(List<Long> projectIds) {
        Map<Long, List<String>> results = new HashMap<>();
        if (projectIds.isEmpty()) return results;
        String placeholders = placeholders(projectIds.size());
        jdbcTemplate.query(
                """
                SELECT pt.project_id, t.name
                FROM project_tags pt
                JOIN tags t ON t.id = pt.tag_id
                WHERE pt.project_id IN (%s)
                ORDER BY t.name
                """.formatted(placeholders),
                rs -> {
                    results.computeIfAbsent(rs.getLong("project_id"), ignored -> new ArrayList<>())
                            .add(rs.getString("name"));
                },
                projectIds.toArray());
        return results;
    }

    public List<ProjectMemberResponse> findMembers(Long groupId) {
        return jdbcTemplate.query(
                """
                SELECT u.id, u.name, UPPER(gm.role) AS role
                FROM group_members gm
                JOIN users u ON u.id = gm.user_id
                WHERE gm.group_id = ?
                ORDER BY CASE WHEN LOWER(gm.role) = 'leader' THEN 0 ELSE 1 END, u.name
                """,
                (rs, row) -> new ProjectMemberResponse(
                        rs.getLong("id"),
                        rs.getString("name"),
                        GroupRole.valueOf(rs.getString("role"))),
                groupId);
    }

    public Map<Long, List<ProjectMemberResponse>> findMembersByGroupIds(List<Long> groupIds) {
        Map<Long, List<ProjectMemberResponse>> results = new HashMap<>();
        if (groupIds.isEmpty()) return results;
        jdbcTemplate.query(
                """
                SELECT gm.group_id, u.id, u.name, UPPER(gm.role) AS role
                FROM group_members gm
                JOIN users u ON u.id = gm.user_id
                WHERE gm.group_id IN (%s)
                ORDER BY gm.group_id,
                         CASE WHEN LOWER(gm.role) = 'leader' THEN 0 ELSE 1 END,
                         u.name
                """.formatted(placeholders(groupIds.size())),
                rs -> {
                    results.computeIfAbsent(rs.getLong("group_id"), ignored -> new ArrayList<>())
                            .add(new ProjectMemberResponse(
                                    rs.getLong("id"),
                                    rs.getString("name"),
                                    GroupRole.valueOf(rs.getString("role"))));
                },
                groupIds.toArray());
        return results;
    }

    public Long insert(Project project) {
        KeyHolder keyHolder = new GeneratedKeyHolder();
        jdbcTemplate.update(connection -> {
            PreparedStatement statement = connection.prepareStatement(
                    """
                    INSERT INTO projects
                        (group_id, title, summary, details, category, academic_year, status, visibility)
                    VALUES (?, ?, ?, ?, ?, ?, 'planning', 'public')
                    """,
                    Statement.RETURN_GENERATED_KEYS);
            statement.setLong(1, project.getGroupId());
            statement.setString(2, project.getTitle());
            statement.setString(3, project.getSummary());
            statement.setString(4, project.getDetails());
            statement.setString(5, project.getCategory());
            statement.setInt(6, project.getAcademicYear());
            return statement;
        }, keyHolder);
        Number key = keyHolder.getKey();
        if (key == null) {
            throw new IllegalStateException("Research ID was not generated.");
        }
        return key.longValue();
    }

    public int update(Project project) {
        return jdbcTemplate.update(
                """
                UPDATE projects
                SET title = ?, summary = ?, details = ?, category = ?, academic_year = ?,
                    status = ?, visibility = ?, updated_at = CURRENT_TIMESTAMP,
                    completed_at = CASE WHEN ? = 'completed' THEN COALESCE(completed_at, CURRENT_TIMESTAMP)
                                        ELSE NULL END
                WHERE id = ? AND status <> 'deleted'
                """,
                project.getTitle(),
                project.getSummary(),
                project.getDetails(),
                project.getCategory(),
                project.getAcademicYear(),
                project.getStatus(),
                project.getVisibility(),
                project.getStatus(),
                project.getId());
    }

    public int softDelete(Long id) {
        return jdbcTemplate.update(
                """
                UPDATE projects
                SET status = 'deleted', updated_at = CURRENT_TIMESTAMP
                WHERE id = ? AND status <> 'deleted'
                """,
                id);
    }

    public void replaceTags(Long projectId, List<String> tagNames, Long userId) {
        jdbcTemplate.update("DELETE FROM project_tags WHERE project_id = ?", projectId);
        for (String name : tagNames) {
            Long tagId = jdbcTemplate.query(
                    "SELECT id FROM tags WHERE name = ?",
                    (rs, row) -> rs.getLong("id"),
                    name).stream().findFirst().orElse(null);
            if (tagId == null) {
                KeyHolder keyHolder = new GeneratedKeyHolder();
                jdbcTemplate.update(connection -> {
                    PreparedStatement statement = connection.prepareStatement(
                            "INSERT INTO tags (name, tag_type, created_by_user_id) VALUES (?, 'hashtag', ?)",
                            Statement.RETURN_GENERATED_KEYS);
                    statement.setString(1, name);
                    statement.setLong(2, userId);
                    return statement;
                }, keyHolder);
                Number key = keyHolder.getKey();
                if (key == null) {
                    throw new IllegalStateException("Tag ID was not generated.");
                }
                tagId = key.longValue();
            }
            jdbcTemplate.update(
                    "INSERT INTO project_tags (project_id, tag_id) VALUES (?, ?)",
                    projectId,
                    tagId);
        }
    }

    private QueryParts queryParts(
            Long userId,
            boolean includeHidden,
            String keyword,
            Integer academicYear,
            String category,
            List<String> tags) {
        List<String> clauses = new ArrayList<>();
        List<Object> args = new ArrayList<>();
        clauses.add("p.status <> 'deleted'");
        clauses.add("(p.visibility = 'public' OR ? = TRUE OR EXISTS " +
                "(SELECT 1 FROM group_members visible_member " +
                "WHERE visible_member.group_id = p.group_id AND visible_member.user_id = ?))");
        args.add(includeHidden);
        args.add(userId);

        if (keyword != null && !keyword.isBlank()) {
            String pattern = "%" + keyword.trim().toLowerCase().replace("!", "!!")
                    .replace("%", "!%").replace("_", "!_") + "%";
            clauses.add("""
                    (LOWER(p.title) LIKE ? ESCAPE '!'
                     OR LOWER(COALESCE(p.summary, '')) LIKE ? ESCAPE '!'
                     OR LOWER(COALESCE(p.details, '')) LIKE ? ESCAPE '!'
                     OR LOWER(g.name) LIKE ? ESCAPE '!'
                     OR EXISTS (
                         SELECT 1 FROM project_tags search_pt
                         JOIN tags search_tag ON search_tag.id = search_pt.tag_id
                         WHERE search_pt.project_id = p.id AND LOWER(search_tag.name) LIKE ? ESCAPE '!'
                     ))
                    """);
            for (int i = 0; i < 5; i++) args.add(pattern);
        }
        if (academicYear != null) {
            clauses.add("p.academic_year = ?");
            args.add(academicYear);
        }
        if (category != null && !category.isBlank()) {
            clauses.add("LOWER(p.category) = ?");
            args.add(category.trim().toLowerCase());
        }
        for (String tag : tags) {
            clauses.add("""
                    EXISTS (
                        SELECT 1 FROM project_tags filter_pt
                        JOIN tags filter_tag ON filter_tag.id = filter_pt.tag_id
                        WHERE filter_pt.project_id = p.id AND LOWER(filter_tag.name) = ?
                    )
                    """);
            args.add(tag.trim().toLowerCase());
        }
        return new QueryParts(String.join(" AND ", clauses), args);
    }

    private String placeholders(int count) {
        return java.util.stream.IntStream.range(0, count)
                .mapToObj(index -> "?")
                .collect(Collectors.joining(", "));
    }

    private record QueryParts(String where, List<Object> args) {
    }
}
