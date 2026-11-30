package com.example.jyobiken.user.repository;

import com.example.jyobiken.user.dto.PostResponse;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.stereotype.Repository;

import java.sql.PreparedStatement;
import java.sql.Statement;
import java.util.List;
import java.util.Optional;

@Repository
public class PostRepository {
    private final JdbcTemplate jdbcTemplate;

    public PostRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    private final String selectSql = """
            SELECT p.id, p.project_id, pr.title AS project_name,
                   pr.group_id,
                   p.created_by_user_id AS author_id, u.name AS author_name,
                   COALESCE(p.title, '') AS title, p.content, p.status,
                   p.published_at, p.created_at, p.updated_at
            FROM posts p
            JOIN projects pr ON pr.id = p.project_id
            JOIN app_user u ON u.id = p.created_by_user_id
            """;

    public List<PostResponse> timeline(Long currentUserId, String keyword) {
        String sql = selectSql + " WHERE p.status = 'published'"
                + (keyword == null || keyword.isBlank()
                ? "" : " AND (LOWER(COALESCE(p.title, '') || ' ' || p.content || ' ' || u.name) LIKE LOWER(?) )")
                + " ORDER BY COALESCE(p.published_at, p.created_at) DESC";
        if (keyword == null || keyword.isBlank()) {
            return jdbcTemplate.query(sql, (rs, rowNum) -> map(rs, currentUserId));
        }
        return jdbcTemplate.query(sql, (rs, rowNum) -> map(rs, currentUserId),
                "%" + keyword.trim() + "%");
    }

    public List<PostResponse> mine(Long currentUserId) {
        return jdbcTemplate.query(selectSql + " WHERE p.created_by_user_id = ? "
                        + "ORDER BY p.updated_at DESC",
                (rs, rowNum) -> map(rs, currentUserId), currentUserId);
    }

    public Optional<PostResponse> findById(Long id, Long currentUserId) {
        List<PostResponse> rows = jdbcTemplate.query(
                selectSql + " WHERE p.id = ?", (rs, rowNum) -> map(rs, currentUserId), id);
        return rows.stream().findFirst();
    }

    public Long insert(Long projectId, Long userId, String title, String content, String status) {
        String published = "published".equals(status) ? "CURRENT_TIMESTAMP" : "NULL";
        KeyHolder keyHolder = new GeneratedKeyHolder();
        jdbcTemplate.update(connection -> {
            PreparedStatement ps = connection.prepareStatement(
                    "INSERT INTO posts (project_id, created_by_user_id, title, content, status, published_at, created_at, updated_at) "
                            + "VALUES (?, ?, ?, ?, ?, " + published + ", CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)",
                    Statement.RETURN_GENERATED_KEYS);
            ps.setLong(1, projectId);
            ps.setLong(2, userId);
            ps.setString(3, title);
            ps.setString(4, content);
            ps.setString(5, status);
            return ps;
        }, keyHolder);
        return keyHolder.getKey() == null ? null : keyHolder.getKey().longValue();
    }

    public int update(Long id, String title, String content, String status) {
        if ("published".equals(status)) {
            return jdbcTemplate.update(
                    "UPDATE posts SET title=?, content=?, status='published', "
                            + "published_at=COALESCE(published_at, CURRENT_TIMESTAMP), updated_at=CURRENT_TIMESTAMP WHERE id=?",
                    title, content, id);
        }
        return jdbcTemplate.update(
                "UPDATE posts SET title=?, content=?, status='draft', published_at=NULL, updated_at=CURRENT_TIMESTAMP WHERE id=?",
                title, content, id);
    }

    public int delete(Long id) {
        return jdbcTemplate.update("DELETE FROM posts WHERE id=?", id);
    }

    public Optional<Long> findProjectIdByGroupId(Long groupId) {
        List<Long> rows = jdbcTemplate.query(
                "SELECT id FROM projects WHERE group_id=?",
                (rs, rowNum) -> rs.getLong("id"), groupId);
        return rows.stream().findFirst();
    }

    public Long createProjectForGroup(Long groupId, String title) {
        KeyHolder keyHolder = new GeneratedKeyHolder();
        jdbcTemplate.update(connection -> {
            PreparedStatement ps = connection.prepareStatement(
                    "INSERT INTO projects (group_id, title, summary, academic_year, status, created_at, updated_at) "
                            + "VALUES (?, ?, '', EXTRACT(YEAR FROM CURRENT_DATE)::INTEGER, 'planning', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)",
                    Statement.RETURN_GENERATED_KEYS);
            ps.setLong(1, groupId);
            ps.setString(2, title);
            return ps;
        }, keyHolder);
        return keyHolder.getKey().longValue();
    }

    private PostResponse map(java.sql.ResultSet rs, Long currentUserId) throws java.sql.SQLException {
        Long authorId = rs.getLong("author_id");
        return new PostResponse(
                rs.getLong("id"),
                rs.getLong("project_id"),
                rs.getLong("group_id"),
                rs.getString("project_name"),
                authorId,
                rs.getString("author_name"),
                rs.getString("title"),
                rs.getString("content"),
                rs.getString("status"),
                rs.getTimestamp("published_at") == null ? null : rs.getTimestamp("published_at").toLocalDateTime(),
                rs.getTimestamp("created_at").toLocalDateTime(),
                rs.getTimestamp("updated_at").toLocalDateTime(),
                authorId.equals(currentUserId));
    }
}
