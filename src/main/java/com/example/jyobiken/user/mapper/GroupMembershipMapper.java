package com.example.jyobiken.user.mapper;

import com.example.jyobiken.user.dto.GroupMembershipResponse;
import org.apache.ibatis.annotations.*;

import java.util.List;

@Mapper
public interface GroupMembershipMapper {

    // 脱退
    @Delete("""
        DELETE FROM group_members
        WHERE group_id = #{groupId}
          AND user_id = #{userId}
    """)
    int delete(
            @Param("groupId") Long groupId,
            @Param("userId") Long userId
    );

    // 役割変更
    @Update("""
        UPDATE group_members
        SET role = LOWER(#{role})
        WHERE group_id = #{groupId}
          AND user_id = #{userId}
    """)
    int updateRole(
            @Param("groupId") Long groupId,
            @Param("userId") Long userId,
            @Param("role") com.example.jyobiken.user.entity.GroupRole role);

    @Insert("""
        INSERT INTO group_members (group_id, user_id, role)
        VALUES (#{groupId}, #{userId}, LOWER(#{role}))
    """)
    int addMember(
            @Param("groupId") Long groupId,
            @Param("userId") Long userId,
            @Param("role") com.example.jyobiken.user.entity.GroupRole role
    );

    // 役割取得
    @Select("""
        SELECT UPPER(role)
        FROM group_members
        WHERE group_id = #{groupId}
          AND user_id = #{userId}
    """)
    String findRole(
            @Param("groupId") Long groupId,
            @Param("userId") Long userId
    );

    @Select("""
        SELECT COUNT(*)
        FROM group_members
        WHERE group_id = #{groupId}
          AND LOWER(role) = 'leader'
    """)
    int countLeaders(@Param("groupId") Long groupId);

    // 所属グループ取得
    @Select("""
        SELECT
            gm.group_id AS groupId,
            rg.name AS groupName,
            UPPER(gm.role) AS role
        FROM group_members gm
        JOIN groups rg
          ON rg.id = gm.group_id
        WHERE gm.user_id = #{userId}
          AND LOWER(rg.status) <> 'deleted'
        ORDER BY rg.name, gm.group_id
    """)
    List<GroupMembershipResponse> findByUserId(Long userId);
}