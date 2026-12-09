CREATE TABLE IF NOT EXISTS roles(
                                    code                 VARCHAR(20) PRIMARY KEY,
    name                 VARCHAR(50) NOT NULL
    );

CREATE TABLE IF NOT EXISTS users(
                                    id                   BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
                                    name                 VARCHAR(50) NOT NULL,
    email                VARCHAR(255) NOT NULL UNIQUE,
    recovery_email       VARCHAR(255),
    password_hash        VARCHAR(255) NOT NULL,
    student_stage        VARCHAR(20) DEFAULT 'general',
    /* 管理者など例外のためにnullを許可。school_year, graduation_year, expires_at*/
    school_year           INTEGER,
    graduation_year      INTEGER,
    expires_at           DATE,
    username             VARCHAR(30),
    introduction         TEXT,
    profile_image        TEXT,
    role                 VARCHAR(20) NOT NULL DEFAULT 'student',
    department           VARCHAR(50),
    status               VARCHAR(50) NOT NULL DEFAULT 'active',
    created_at           TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (role) REFERENCES roles(code)
    );
ALTER TABLE users ADD COLUMN IF NOT EXISTS username VARCHAR(30);
ALTER TABLE users ADD COLUMN IF NOT EXISTS introduction TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS profile_image TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS idx_users_username ON users(username);

CREATE TABLE IF NOT EXISTS production_enrollments(
                                                     user_id              BIGINT NOT NULL,
                                                     academic_year        INTEGER NOT NULL,
                                                     semester             INTEGER NOT NULL CHECK(semester IN (1, 2)),
    is_enrolled          BOOLEAN NOT NULL,
    answered_at          TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (user_id, academic_year, semester),
    FOREIGN KEY (user_id) REFERENCES users(id)
    );

CREATE TABLE IF NOT EXISTS groups(
                                     id                   BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
                                     name                 VARCHAR(50) NOT NULL,
    description          TEXT,
    status               VARCHAR(20) NOT NULL DEFAULT 'active',
    created_by           BIGINT NOT NULL,
    is_recruiting        BOOLEAN NOT NULL DEFAULT FALSE,
    created_at           TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at           TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,


    FOREIGN KEY (created_by) REFERENCES users(id)
    );

CREATE TABLE IF NOT EXISTS group_members(
                                            group_id             BIGINT NOT NULL,
                                            user_id              BIGINT NOT NULL,
                                            role                 VARCHAR(20) NOT NULL DEFAULT 'member',
    joined_at            TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (group_id, user_id),
    FOREIGN KEY (group_id) REFERENCES groups(id),
    FOREIGN KEY (user_id) REFERENCES users(id)
    );

CREATE TABLE IF NOT EXISTS projects(
                                       id                   BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
                                       group_id             BIGINT NOT NULL UNIQUE,
                                       title                VARCHAR(255) NOT NULL,
    summary              TEXT,
    details              TEXT,
    category             VARCHAR(50) NOT NULL DEFAULT 'その他',
    academic_year        INTEGER NOT NULL,
    status               VARCHAR(20) NOT NULL DEFAULT 'planning',
    visibility           VARCHAR(20) NOT NULL DEFAULT 'public',
    created_at           TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at           TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    completed_at         TIMESTAMP,

    FOREIGN KEY (group_id) REFERENCES groups(id)
    );

CREATE INDEX IF NOT EXISTS idx_projects_year_status ON projects(academic_year, status);
ALTER TABLE projects ADD COLUMN IF NOT EXISTS details TEXT;
ALTER TABLE projects ADD COLUMN IF NOT EXISTS category VARCHAR(50) NOT NULL DEFAULT 'その他';
ALTER TABLE projects ADD COLUMN IF NOT EXISTS visibility VARCHAR(20) NOT NULL DEFAULT 'public';
CREATE INDEX IF NOT EXISTS idx_projects_category ON projects(category);

CREATE TABLE IF NOT EXISTS posts(
                                    id                   BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
                                    project_id           BIGINT NOT NULL,
                                    created_by_user_id   BIGINT NOT NULL,
                                    title                VARCHAR(255) NOT NULL DEFAULT '',
                                    content              TEXT NOT NULL,
                                    status               VARCHAR(20) NOT NULL DEFAULT 'draft',
    version              INTEGER NOT NULL DEFAULT 0,
    published_at         TIMESTAMP,
    created_at           TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at           TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (project_id) REFERENCES projects(id),
    FOREIGN KEY (created_by_user_id) REFERENCES users(id)
    );
ALTER TABLE posts ADD COLUMN IF NOT EXISTS title VARCHAR(255) NOT NULL DEFAULT '';

CREATE TABLE IF NOT EXISTS comments(
                                       id                     BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
                                       post_id                BIGINT NOT NULL,
                                       created_by_user_id     BIGINT NOT NULL,
                                       parent_comment_id      BIGINT,
                                       content                VARCHAR(500) NOT NULL,
    status                 VARCHAR(20) NOT NULL DEFAULT 'published',
    created_at             TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at             TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY(post_id) REFERENCES posts(id),
    FOREIGN KEY(created_by_user_id) REFERENCES users(id),
    FOREIGN KEY(parent_comment_id) REFERENCES comments(id)
    );

CREATE TABLE IF NOT EXISTS reaction_types(
                                             id                     BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
                                             code                   VARCHAR(20) NOT NULL UNIQUE,
    name                   VARCHAR(50) NOT NULL,
    is_active              BOOLEAN NOT NULL DEFAULT TRUE
    );

CREATE TABLE IF NOT EXISTS post_reactions(
                                             post_id                BIGINT NOT NULL,
                                             user_id                BIGINT NOT NULL,
                                             reaction_type_id       BIGINT NOT NULL,
                                             created_at             TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

                                             PRIMARY KEY(post_id, user_id, reaction_type_id),
    FOREIGN KEY(post_id) REFERENCES posts(id),
    FOREIGN KEY(user_id) REFERENCES users(id),
    FOREIGN KEY(reaction_type_id) REFERENCES reaction_types(id)
    );

CREATE TABLE IF NOT EXISTS project_reactions(
                                                project_id             BIGINT NOT NULL,
                                                user_id                BIGINT NOT NULL,
                                                reaction_type_id       BIGINT NOT NULL,
                                                created_at             TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

                                                PRIMARY KEY(project_id, user_id, reaction_type_id),
    FOREIGN KEY(project_id) REFERENCES projects(id),
    FOREIGN KEY(user_id) REFERENCES users(id),
    FOREIGN KEY(reaction_type_id) REFERENCES reaction_types(id)
    );

CREATE TABLE IF NOT EXISTS tags(
                                   id                     BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
                                   name                   VARCHAR(10) NOT NULL UNIQUE,
    tag_type               VARCHAR(20) NOT NULL DEFAULT 'hashtag',
    created_by_user_id     BIGINT NOT NULL,
    is_active              BOOLEAN NOT NULL DEFAULT TRUE,
    created_at             TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY(created_by_user_id) REFERENCES users(id)
    );

CREATE TABLE IF NOT EXISTS project_tags(
                                           project_id             BIGINT NOT NULL,
                                           tag_id                 BIGINT NOT NULL,

                                           PRIMARY KEY(project_id, tag_id),
    FOREIGN KEY(project_id) REFERENCES projects(id),
    FOREIGN KEY(tag_id) REFERENCES tags(id)
    );

CREATE TABLE IF NOT EXISTS post_tags(
                                        post_id                BIGINT NOT NULL,
                                        tag_id                 BIGINT NOT NULL,

                                        PRIMARY KEY(post_id, tag_id),
    FOREIGN KEY(post_id) REFERENCES posts(id),
    FOREIGN KEY(tag_id) REFERENCES tags(id)
    );

CREATE TABLE IF NOT EXISTS files(
                                    id                     BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
                                    project_id             BIGINT NOT NULL,
                                    post_id                BIGINT,
                                    uploaded_by_user_id    BIGINT NOT NULL,
                                    file_purpose           VARCHAR(20) NOT NULL DEFAULT 'post',
    original_name          VARCHAR(50) NOT NULL,
    sizes_bytes            BIGINT NOT NULL,
    created_at             TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY(project_id) REFERENCES projects(id),
    FOREIGN KEY(post_id) REFERENCES posts(id),
    FOREIGN KEY (uploaded_by_user_id) REFERENCES users(id)
    );

CREATE TABLE IF NOT EXISTS bookmarks(
                                        user_id                BIGINT NOT NULL,
                                        project_id             BIGINT NOT NULL,
                                        created_at             TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

                                        PRIMARY KEY(user_id, project_id),
    FOREIGN KEY(user_id) REFERENCES users(id),
    FOREIGN KEY(project_id) REFERENCES projects(id)
    );

CREATE TABLE IF NOT EXISTS view_events(
                                          id                     BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
                                          project_id             BIGINT NOT NULL,
                                          viewer_user_id         BIGINT NOT NULL,
                                          viewed_at              TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

                                          FOREIGN KEY(project_id) REFERENCES projects(id),
    FOREIGN KEY(viewer_user_id) REFERENCES users(id)
    );



CREATE TABLE IF NOT EXISTS admin_audit_log (
                                               id BIGINT GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
                                               actor_email VARCHAR(255) NOT NULL,
    action VARCHAR(64) NOT NULL,
    target_type VARCHAR(64) NOT NULL,
    target_id BIGINT,
    details VARCHAR(2000),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP

    );
