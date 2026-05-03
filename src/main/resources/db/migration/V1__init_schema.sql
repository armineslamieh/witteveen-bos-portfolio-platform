-- ============================================================
-- V1__init_schema.sql
-- WBPP initial schema — all core tables
-- ============================================================

-- ── Users ─────────────────────────────────────────────────
CREATE TABLE users (
    id            BIGSERIAL    PRIMARY KEY,
    username      VARCHAR(100) NOT NULL UNIQUE,
    full_name     VARCHAR(200) NOT NULL,
    email         VARCHAR(200) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role          user_role    NOT NULL DEFAULT 'PROJECT_LEADER',
    active        BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at    TIMESTAMP    NOT NULL DEFAULT NOW()
);

-- ── Clients ───────────────────────────────────────────────
CREATE TABLE clients (
    id         BIGSERIAL    PRIMARY KEY,
    name       VARCHAR(200) NOT NULL,
    email      VARCHAR(200),
    phone      VARCHAR(50),
    created_at TIMESTAMP    NOT NULL DEFAULT NOW()
);

-- ── Projects ──────────────────────────────────────────────
CREATE TABLE projects (
    id            BIGSERIAL       PRIMARY KEY,
    code          INTEGER         NOT NULL UNIQUE,
    name          VARCHAR(300)    NOT NULL,
    short_name    VARCHAR(50),
    description   VARCHAR(500),
    complexity_description VARCHAR(500),
    complexity_rating VARCHAR(20),
    phase         phase_type      NOT NULL DEFAULT 'NEW_REQUEST',
    project_type  project_type_enum,
    country       VARCHAR(100),
    client_id     BIGINT          REFERENCES clients(id),
    lead_user_id  BIGINT          REFERENCES users(id),
    budget        NUMERIC(14,2),
    budget_spent  NUMERIC(14,2)   NOT NULL DEFAULT 0,
    created_at    TIMESTAMP       NOT NULL DEFAULT NOW(),
    updated_at    TIMESTAMP,
    closed_at     TIMESTAMP,
    closed_by_id  BIGINT          REFERENCES users(id)
);

-- ── Project <-> Team Members (many-to-many) ───────────────
CREATE TABLE project_members (
    project_id  BIGINT      NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    user_id     BIGINT      NOT NULL REFERENCES users(id),
    member_role VARCHAR(30) NOT NULL DEFAULT 'TEAM_MEMBER',
    PRIMARY KEY (project_id, user_id)
);

-- ── Partners / Suppliers ──────────────────────────────────
CREATE TABLE project_partners (
    id          BIGSERIAL    PRIMARY KEY,
    project_id  BIGINT       NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    name        VARCHAR(200) NOT NULL,
    scope       TEXT,
    created_at  TIMESTAMP    NOT NULL DEFAULT NOW()
);

-- ── Tasks ─────────────────────────────────────────────────
CREATE TABLE project_tasks (
    id           BIGSERIAL    PRIMARY KEY,
    project_id   BIGINT       NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    title        VARCHAR(300) NOT NULL,
    description  TEXT,
    assignee_id  BIGINT       REFERENCES users(id),
    done         BOOLEAN      NOT NULL DEFAULT FALSE,
    created_at   TIMESTAMP    NOT NULL DEFAULT NOW(),
    completed_at TIMESTAMP
);

-- ── Update Logs ───────────────────────────────────────────
CREATE TABLE update_logs (
    id         BIGSERIAL PRIMARY KEY,
    project_id BIGINT    NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    author_id  BIGINT    REFERENCES users(id),
    content    TEXT      NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- ── Risks ─────────────────────────────────────────────────
CREATE TABLE project_risks (
    id          BIGSERIAL    PRIMARY KEY,
    project_id  BIGINT       NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    description TEXT          NOT NULL,
    severity    severity_type NOT NULL DEFAULT 'MEDIUM',
    created_at  TIMESTAMP     NOT NULL DEFAULT NOW()
);

-- ── Documents ─────────────────────────────────────────────
CREATE TABLE project_documents (
    id           BIGSERIAL    PRIMARY KEY,
    project_id   BIGINT       NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    file_name    VARCHAR(300),
    url          TEXT,
    uploaded_by  BIGINT       REFERENCES users(id),
    created_at   TIMESTAMP    NOT NULL DEFAULT NOW()
);

-- ── Evaluation ────────────────────────────────────────────
CREATE TABLE evaluations (
    id                    BIGSERIAL PRIMARY KEY,
    project_id            BIGINT    NOT NULL UNIQUE REFERENCES projects(id) ON DELETE CASCADE,
    rating_quality        SMALLINT  CHECK (rating_quality BETWEEN 1 AND 5),
    rating_client         SMALLINT  CHECK (rating_client BETWEEN 1 AND 5),
    rating_budget         SMALLINT  CHECK (rating_budget BETWEEN 1 AND 5),
    rating_schedule       SMALLINT  CHECK (rating_schedule BETWEEN 1 AND 5),
    rating_team           SMALLINT  CHECK (rating_team BETWEEN 1 AND 5),
    client_feedback       TEXT,
    final_budget_spent    NUMERIC(14,2),
    final_duration_months SMALLINT,
    created_at            TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at            TIMESTAMP
);

-- ── Lessons Learned ───────────────────────────────────────
CREATE TABLE lessons (
    id          BIGSERIAL   PRIMARY KEY,
    project_id  BIGINT      NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    lesson_type lesson_type_enum NOT NULL,
    description TEXT              NOT NULL,
    created_at  TIMESTAMP   NOT NULL DEFAULT NOW()
);

-- ── Closure Checklist ─────────────────────────────────────
CREATE TABLE closure_checklist (
    id         BIGSERIAL    PRIMARY KEY,
    project_id BIGINT       NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    item_key   VARCHAR(100) NOT NULL,  -- e.g. 'FINAL_REPORT', 'CLIENT_SIGNOFF'
    checked    BOOLEAN      NOT NULL DEFAULT FALSE,
    checked_at TIMESTAMP,
    UNIQUE (project_id, item_key)
);

-- ── Indexes ───────────────────────────────────────────────
CREATE INDEX idx_projects_code         ON projects(code);
CREATE INDEX idx_projects_phase        ON projects(phase);
CREATE INDEX idx_projects_lead         ON projects(lead_user_id);
CREATE INDEX idx_tasks_project         ON project_tasks(project_id);
CREATE INDEX idx_tasks_assignee        ON project_tasks(assignee_id);
CREATE INDEX idx_logs_project          ON update_logs(project_id);
CREATE INDEX idx_lessons_project       ON lessons(project_id);
CREATE INDEX idx_lessons_type          ON lessons(lesson_type);