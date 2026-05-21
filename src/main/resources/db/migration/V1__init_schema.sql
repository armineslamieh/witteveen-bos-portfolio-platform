-- ============================================================
-- V1__init_schema.sql
-- WBPP full schema — all core tables
-- ============================================================

-- ------------------------------------------------------------
-- Users
-- ------------------------------------------------------------
CREATE TABLE users
(
    id            BIGSERIAL    PRIMARY KEY,
    username      VARCHAR(100) NOT NULL UNIQUE,
    full_name     VARCHAR(200) NOT NULL,
    email         VARCHAR(200) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role          user_role    NOT NULL DEFAULT 'PROJECT_LEADER',
    active        BOOLEAN      NOT NULL DEFAULT TRUE
);

-- ------------------------------------------------------------
-- Clients
-- ------------------------------------------------------------
CREATE TABLE clients
(
    id    BIGSERIAL    PRIMARY KEY,
    name  VARCHAR(200) NOT NULL,
    email VARCHAR(200),
    phone VARCHAR(50)
);

-- ------------------------------------------------------------
-- Projects
-- ------------------------------------------------------------
CREATE TABLE projects
(
    id                     BIGSERIAL           PRIMARY KEY,
    code                   INTEGER             NOT NULL UNIQUE,
    name                   VARCHAR(300)        NOT NULL,
    short_name             VARCHAR(50),
    description            VARCHAR(500),
    complexity_description VARCHAR(500),
    complexity_rating      complexity_rating,
    is_complex             BOOLEAN             NOT NULL DEFAULT FALSE,
    phase                  phase_type          NOT NULL DEFAULT 'NEW_REQUEST',
    project_status         project_status_type NOT NULL DEFAULT 'ON_TRACK',
    country                VARCHAR(100),
    client_id              BIGINT              REFERENCES clients (id),
    lead_user_id           BIGINT              REFERENCES users (id),
    closed_by_id           BIGINT              REFERENCES users (id),
    budget                 NUMERIC(14, 2),
    budget_spent           NUMERIC(14, 2)      NOT NULL DEFAULT 0,
    request_status         request_status_type NOT NULL DEFAULT 'PENDING'
);

-- ------------------------------------------------------------
-- Project members
-- Each user can have a different role per project.
-- Only DEPARTMENT_LEADER or PROJECT_LEADER may manage these.
-- ------------------------------------------------------------
CREATE TABLE project_members
(
    project_id  BIGINT      NOT NULL REFERENCES projects (id) ON DELETE CASCADE,
    user_id     BIGINT      NOT NULL REFERENCES users (id),
    member_role VARCHAR(30) NOT NULL DEFAULT 'TEAM_MEMBER',
    PRIMARY KEY (project_id, user_id)
);

-- ------------------------------------------------------------
-- Project partners / suppliers
-- ------------------------------------------------------------
CREATE TABLE project_partners
(
    id         BIGSERIAL    PRIMARY KEY,
    project_id BIGINT       NOT NULL REFERENCES projects (id) ON DELETE CASCADE,
    name       VARCHAR(200) NOT NULL,
    scope      TEXT
);

-- ------------------------------------------------------------
-- Project risks
-- Visible in both proposal and execution phases.
-- ------------------------------------------------------------
CREATE TABLE project_risks
(
    id          BIGSERIAL     PRIMARY KEY,
    project_id  BIGINT        NOT NULL REFERENCES projects (id) ON DELETE CASCADE,
    description VARCHAR(500)  NOT NULL,
    severity    severity_type NOT NULL DEFAULT 'MEDIUM'
);

-- ------------------------------------------------------------
-- Milestones (proposal phase planning)
-- Each project may have many milestones.
-- ------------------------------------------------------------
CREATE TABLE milestones
(
    id         BIGSERIAL    PRIMARY KEY,
    project_id BIGINT       NOT NULL REFERENCES projects (id) ON DELETE CASCADE,
    title      VARCHAR(300) NOT NULL,
    description TEXT,
    due_date   DATE,
    created_at TIMESTAMP    NOT NULL DEFAULT NOW()
);

-- ------------------------------------------------------------
-- Milestone tasks
-- Tasks that belong to a specific milestone.
-- Assignee must be a project member.
-- ------------------------------------------------------------
CREATE TABLE milestone_tasks
(
    id           BIGSERIAL    PRIMARY KEY,
    milestone_id BIGINT       NOT NULL REFERENCES milestones (id) ON DELETE CASCADE,
    title        VARCHAR(300) NOT NULL,
    description  TEXT,
    assignee_id  BIGINT       REFERENCES users (id),
    done         BOOLEAN      NOT NULL DEFAULT FALSE,
    due_date     DATE
);

-- ------------------------------------------------------------
-- Project tasks (execution phase — flat task list per project)
-- Separate from milestone tasks for the execution phase view.
-- ------------------------------------------------------------
CREATE TABLE project_tasks
(
    id          BIGSERIAL    PRIMARY KEY,
    project_id  BIGINT       NOT NULL REFERENCES projects (id) ON DELETE CASCADE,
    title       VARCHAR(300) NOT NULL,
    description TEXT,
    assignee_id BIGINT       REFERENCES users (id),
    done        BOOLEAN      NOT NULL DEFAULT FALSE
);

-- ------------------------------------------------------------
-- Update logs (execution phase — project activity log)
-- Any project member may post a log entry.
-- ------------------------------------------------------------
CREATE TABLE update_logs
(
    id         BIGSERIAL PRIMARY KEY,
    project_id BIGINT    NOT NULL REFERENCES projects (id) ON DELETE CASCADE,
    author_id  BIGINT    REFERENCES users (id),
    content    TEXT      NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- ------------------------------------------------------------
-- Notifications
-- Per-user inbox for project activity
-- ------------------------------------------------------------
CREATE TABLE notifications
(
    id           BIGSERIAL          PRIMARY KEY,
    recipient_id BIGINT             NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    actor_id     BIGINT             REFERENCES users (id) ON DELETE SET NULL,
    project_id   BIGINT             NOT NULL REFERENCES projects (id) ON DELETE CASCADE,
    type         notification_type  NOT NULL,
    entity_type  VARCHAR(50),
    entity_id    BIGINT,
    message      TEXT               NOT NULL,
    read         BOOLEAN            NOT NULL DEFAULT FALSE,
    created_at   TIMESTAMP          NOT NULL DEFAULT NOW()
);

-- ------------------------------------------------------------
-- Project documents
-- ------------------------------------------------------------
CREATE TABLE project_documents
(
    id          BIGSERIAL    PRIMARY KEY,
    project_id  BIGINT       NOT NULL REFERENCES projects (id) ON DELETE CASCADE,
    file_name   VARCHAR(300),
    url         TEXT,
    uploaded_by BIGINT       REFERENCES users (id)
);

-- ------------------------------------------------------------
-- Phase approval requests
-- Audit trail for phase transitions.
-- Requested by PROJECT_LEADER, reviewed by DEPARTMENT_LEADER.
-- ------------------------------------------------------------
CREATE TABLE phase_approval_requests
(
    id           BIGSERIAL   PRIMARY KEY,
    project_id   BIGINT      NOT NULL REFERENCES projects (id) ON DELETE CASCADE,
    from_phase   phase_type  NOT NULL,
    to_phase     phase_type  NOT NULL,
    requested_by BIGINT      NOT NULL REFERENCES users (id),
    reviewed_by  BIGINT      REFERENCES users (id),
    status       VARCHAR(20) NOT NULL DEFAULT 'PENDING'
                             CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED')),
    comment      TEXT,
    requested_at TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP,
    reviewed_at  TIMESTAMP
);

-- ------------------------------------------------------------
-- Evaluations (evaluation phase)
-- ------------------------------------------------------------
CREATE TABLE evaluations
(
    id                    BIGSERIAL     PRIMARY KEY,
    project_id            BIGINT        NOT NULL UNIQUE REFERENCES projects (id) ON DELETE CASCADE,
    rating_quality        SMALLINT      CHECK (rating_quality  BETWEEN 1 AND 5),
    rating_client         SMALLINT      CHECK (rating_client   BETWEEN 1 AND 5),
    rating_budget         SMALLINT      CHECK (rating_budget   BETWEEN 1 AND 5),
    rating_schedule       SMALLINT      CHECK (rating_schedule BETWEEN 1 AND 5),
    rating_team           SMALLINT      CHECK (rating_team     BETWEEN 1 AND 5),
    client_feedback       TEXT,
    final_budget_spent    NUMERIC(14, 2),
    final_duration_months SMALLINT
);

-- ------------------------------------------------------------
-- Lessons learned (evaluation phase)
-- ------------------------------------------------------------
CREATE TABLE lessons
(
    id          BIGSERIAL        PRIMARY KEY,
    project_id  BIGINT           NOT NULL REFERENCES projects (id) ON DELETE CASCADE,
    lesson_type lesson_type_enum NOT NULL,
    description TEXT             NOT NULL
);

-- ------------------------------------------------------------
-- Closure checklist (evaluation phase)
-- ------------------------------------------------------------
CREATE TABLE closure_checklist
(
    id         BIGSERIAL    PRIMARY KEY,
    project_id BIGINT       NOT NULL REFERENCES projects (id) ON DELETE CASCADE,
    item_key   VARCHAR(100) NOT NULL,
    checked    BOOLEAN      NOT NULL DEFAULT FALSE,
    UNIQUE (project_id, item_key)
);

-- ============================================================
-- Indexes
-- ============================================================

-- Projects
CREATE INDEX idx_projects_code           ON projects (code);
CREATE INDEX idx_projects_phase          ON projects (phase);
CREATE INDEX idx_projects_status         ON projects (project_status);
CREATE INDEX idx_projects_lead           ON projects (lead_user_id);
CREATE INDEX idx_projects_closed_by      ON projects (closed_by_id);

-- Members
CREATE INDEX idx_members_user            ON project_members (user_id);

-- Risks
CREATE INDEX idx_risks_project           ON project_risks (project_id);

-- Milestones
CREATE INDEX idx_milestones_project      ON milestones (project_id);
CREATE INDEX idx_milestone_tasks_ms      ON milestone_tasks (milestone_id);
CREATE INDEX idx_milestone_tasks_assignee ON milestone_tasks (assignee_id);

-- Project tasks (execution phase)
CREATE INDEX idx_tasks_project           ON project_tasks (project_id);
CREATE INDEX idx_tasks_assignee          ON project_tasks (assignee_id);

-- Update logs
CREATE INDEX idx_logs_project            ON update_logs (project_id);
CREATE INDEX idx_logs_created_at         ON update_logs (created_at DESC);

-- Notifications
CREATE INDEX idx_notifications_recipient      ON notifications (recipient_id);
CREATE INDEX idx_notifications_recipient_read ON notifications (recipient_id, read);
CREATE INDEX idx_notifications_project        ON notifications (project_id);
CREATE INDEX idx_notifications_created_at     ON notifications (created_at DESC);
CREATE INDEX idx_notifications_type           ON notifications (type);
CREATE INDEX idx_notifications_recipient_unread
    ON notifications (recipient_id, read)
    WHERE read = FALSE;

-- Lessons
CREATE INDEX idx_lessons_project         ON lessons (project_id);
CREATE INDEX idx_lessons_type            ON lessons (lesson_type);

-- Phase approvals
CREATE INDEX idx_phase_approvals_status         ON phase_approval_requests (status);
CREATE INDEX idx_phase_approvals_project        ON phase_approval_requests (project_id);
CREATE INDEX idx_phase_approvals_project_status ON phase_approval_requests (project_id, status);
CREATE INDEX idx_phase_approvals_requested_at   ON phase_approval_requests (requested_at DESC);