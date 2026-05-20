-- ============================================================
-- V2__seed_data.sql
-- Dev seed data — mirrors the proposal + execution wireframes
-- ============================================================

-- ============================================================
-- SEED 1: Rijkswaterstaat — execution + proposal projects
-- ============================================================

WITH seed_client AS (
    INSERT INTO clients (name, email, phone)
    VALUES ('Rijkswaterstaat', 'contact@rijkswaterstaat.nl', '+31 70 000 0000')
    RETURNING id
),
seed_users AS (
    INSERT INTO users (username, full_name, email, password_hash, role)
    VALUES
        ('j.bakker',    'Jan Bakker',        'j.bakker@wbpp.nl',    crypt('password123', gen_salt('bf', 12)), 'DIRECTOR'),
        ('s.visser',    'Sara Visser',       's.visser@wbpp.nl',    crypt('password123', gen_salt('bf', 12)), 'PROJECT_LEADER'),
        ('m.hassan',    'Mohamed Hassan',    'm.hassan@wbpp.nl',    crypt('password123', gen_salt('bf', 12)), 'TEAM_MEMBER'),
        ('a.vermeulen', 'Annette Vermeulen', 'a.vermeulen@wbpp.nl', crypt('password123', gen_salt('bf', 12)), 'DEPARTMENT_LEADER')
    RETURNING id, username, role
),
-- EXECUTION phase project (matches execution wireframe)
proj_renov AS (
    INSERT INTO projects (
        code, name, short_name, description,
        is_complex, phase, project_status, request_status, country,
        client_id, lead_user_id,
        budget, budget_spent
    )
    SELECT
        10001,
        'Office Renovation Den Haag',
        'RENOV-DH',
        'Simple interior renovation of 3rd floor office space.',
        FALSE,
        'EXECUTION',
        'ON_TRACK',
        'APPROVED',
        'Netherlands',
        (SELECT id FROM seed_client),
        (SELECT id FROM seed_users WHERE username = 's.visser'),
        75000.00, 22000.00
    RETURNING id
),
-- PROPOSAL phase project (matches proposal wireframe)
proj_highway AS (
    INSERT INTO projects (
        code, name, short_name, description,
        complexity_description, complexity_rating,
        is_complex, phase, project_status, request_status, country,
        client_id, lead_user_id,
        budget, budget_spent
    )
    SELECT
        10002,
        'A16 Highway Infrastructure Expansion',
        'A16-EXP',
        'Large-scale highway expansion including 4 new bridges and tunnel work.',
        'Multi-stakeholder coordination across 3 provinces, environmental permits required, heavy machinery logistics.',
        'VERY_HIGH',
        TRUE,
        'PROPOSAL',
        'AT_RISK',
        'APPROVED',
        'Netherlands',
        (SELECT id FROM seed_client),
        (SELECT id FROM seed_users WHERE username = 's.visser'),
        4500000.00, 150000.00
    RETURNING id
),
all_projects AS (
    SELECT id FROM proj_renov
    UNION ALL
    SELECT id FROM proj_highway
)
INSERT INTO project_members (project_id, user_id, member_role)
SELECT
    p.id,
    u.id,
    CASE u.role
        WHEN 'DIRECTOR'           THEN 'DIRECTOR'
        WHEN 'PROJECT_LEADER'     THEN 'PROJECT_LEADER'
        WHEN 'DEPARTMENT_LEADER'  THEN 'DEPARTMENT_LEADER'
        ELSE                           'TEAM_MEMBER'
    END
FROM all_projects p
CROSS JOIN seed_users u
ON CONFLICT DO NOTHING;

-- ── Risks ─────────────────────────────────────────────────────

INSERT INTO project_risks (project_id, description, severity) VALUES
    (
        (SELECT id FROM projects WHERE code = 10001),
        'Furniture delivery delay due to supply chain issues.',
        'LOW'
    ),
    (
        (SELECT id FROM projects WHERE code = 10002),
        'Environmental permit may be rejected, blocking construction start.',
        'HIGH'
    ),
    (
        (SELECT id FROM projects WHERE code = 10002),
        'Budget overrun risk due to material cost inflation.',
        'MEDIUM'
    );

-- ── Milestones + milestone tasks (proposal phase — project 10002) ─

WITH ms_kickoff AS (
    INSERT INTO milestones (project_id, title, due_date)
    VALUES (
        (SELECT id FROM projects WHERE code = 10002),
        'Kickoff Meeting',
        '2026-05-15'
    )
    RETURNING id
),
ms_env AS (
    INSERT INTO milestones (project_id, title, due_date)
    VALUES (
        (SELECT id FROM projects WHERE code = 10002),
        'Environmental Report Submission',
        '2028-06-30'
    )
    RETURNING id
),
ms_permit AS (
    INSERT INTO milestones (project_id, title, due_date)
    VALUES (
        (SELECT id FROM projects WHERE code = 10002),
        'Permit Approval Deadline',
        '2028-08-15'
    )
    RETURNING id
)
INSERT INTO milestone_tasks (milestone_id, title, assignee_id, done) VALUES
    (
        (SELECT id FROM ms_env),
        'Commission EIA from certified agency',
        (SELECT id FROM users WHERE username = 's.visser'),
        FALSE
    ),
    (
        (SELECT id FROM ms_env),
        'Review draft environmental report',
        (SELECT id FROM users WHERE username = 'm.hassan'),
        FALSE
    ),
    (
        (SELECT id FROM ms_kickoff),
        'Invite all 3 provincial leads',
        (SELECT id FROM users WHERE username = 's.visser'),
        TRUE
    ),
    (
        (SELECT id FROM ms_permit),
        'Submit permit application to municipality',
        (SELECT id FROM users WHERE username = 's.visser'),
        FALSE
    );

-- ── Project tasks (execution phase — project 10001) ───────────

INSERT INTO project_tasks (project_id, title, description, assignee_id, done) VALUES
    (
        (SELECT id FROM projects WHERE code = 10001),
        'Conduct site survey',
        'Survey current office layout and measure spaces.',
        (SELECT id FROM users WHERE username = 'm.hassan'),
        FALSE
    ),
    (
        (SELECT id FROM projects WHERE code = 10001),
        'Draft environmental report',
        'Compile air quality and noise measurements.',
        (SELECT id FROM users WHERE username = 'm.hassan'),
        FALSE
    ),
    (
        (SELECT id FROM projects WHERE code = 10001),
        'Client kickoff meeting',
        'Align on scope and timeline with Rijkswaterstaat.',
        (SELECT id FROM users WHERE username = 's.visser'),
        TRUE
    ),
    (
        (SELECT id FROM projects WHERE code = 10001),
        'Submit permit application',
        'File renovation permit with Den Haag municipality.',
        (SELECT id FROM users WHERE username = 's.visser'),
        FALSE
    ),
    (
        (SELECT id FROM projects WHERE code = 10001),
        'Prepare budget overview',
        'Break down costs per work package.',
        (SELECT id FROM users WHERE username = 's.visser'),
        TRUE
    );

-- ── Update logs (execution phase — project 10001) ─────────────

INSERT INTO update_logs (project_id, author_id, content, created_at) VALUES
    (
        (SELECT id FROM projects WHERE code = 10001),
        (SELECT id FROM users WHERE username = 's.visser'),
        'Project kicked off. Floor plan draft started by Mohamed.',
        NOW() - INTERVAL '3 days'
    ),
    (
        (SELECT id FROM projects WHERE code = 10001),
        (SELECT id FROM users WHERE username = 'm.hassan'),
        'Site survey completed. Report being drafted.',
        NOW() - INTERVAL '3 days'
    ),
    (
        (SELECT id FROM projects WHERE code = 10001),
        (SELECT id FROM users WHERE username = 's.visser'),
        'Decided to proceed with Supplier B for materials — 15% cost saving.',
        NOW() - INTERVAL '2 days'
    ),
    (
        (SELECT id FROM projects WHERE code = 10001),
        (SELECT id FROM users WHERE username = 'm.hassan'),
        'Environmental report draft shared with client for review.',
        NOW() - INTERVAL '1 day'
    ),
    (
        (SELECT id FROM projects WHERE code = 10001),
        (SELECT id FROM users WHERE username = 's.visser'),
        'Received confirmation from municipality for site access next week.',
        NOW() - INTERVAL '2 hours'
    );

-- ── Lessons learned ───────────────────────────────────────────

INSERT INTO lessons (project_id, lesson_type, description) VALUES
    (
        (SELECT id FROM projects WHERE code = 10001),
        'WENT_WELL',
        'Team communication was smooth thanks to weekly standups.'
    ),
    (
        (SELECT id FROM projects WHERE code = 10002),
        'IMPROVEMENT',
        'Start permit applications earlier in next complex project.'
    );

-- ── Closure checklist (non-complex project only) ──────────────

INSERT INTO closure_checklist (project_id, item_key, checked) VALUES
    ((SELECT id FROM projects WHERE code = 10001), 'FINAL_REPORT',    TRUE),
    ((SELECT id FROM projects WHERE code = 10001), 'CLIENT_SIGNOFF',  FALSE),
    ((SELECT id FROM projects WHERE code = 10001), 'BUDGET_APPROVED', TRUE);

-- ── Phase approval (RENOV-DH: EXECUTION → EVALUATION) ─────────

INSERT INTO phase_approval_requests (project_id, from_phase, to_phase, requested_by, status, comment)
VALUES (
    (SELECT id FROM projects WHERE code = 10001),
    'EXECUTION',
    'EVALUATION',
    (SELECT id FROM users WHERE username = 's.visser'),
    'PENDING',
    'Ready for department leader review.'
);

-- ============================================================
-- SEED 2: Delta Infra BV — new request with pending approval
-- ============================================================

WITH demo_client AS (
    INSERT INTO clients (name, email, phone)
    VALUES ('Delta Infra BV', 'info@deltainfra.nl', '+31 10 555 0101')
    RETURNING id
),
demo_project AS (
    INSERT INTO projects (
        code, name, short_name, description,
        is_complex, phase, project_status, request_status, country,
        client_id, lead_user_id,
        budget, budget_spent
    )
    SELECT
        10003,
        'Harbor Access Safety Review',
        'HARBOR-RV',
        'New request for a safety review and risk assessment before proposal work starts.',
        FALSE,
        'NEW_REQUEST',
        'ON_TRACK',
        'PENDING',
        'Netherlands',
        (SELECT id FROM demo_client),
        (SELECT id FROM users WHERE username = 's.visser'),
        180000.00,
        0
    FROM demo_client
    RETURNING id
)
INSERT INTO project_members (project_id, user_id, member_role)
SELECT
    demo_project.id,
    u.id,
    CASE u.role
        WHEN 'DIRECTOR'           THEN 'DIRECTOR'
        WHEN 'PROJECT_LEADER'     THEN 'PROJECT_LEADER'
        WHEN 'DEPARTMENT_LEADER'  THEN 'DEPARTMENT_LEADER'
        ELSE                           'TEAM_MEMBER'
    END
FROM demo_project
CROSS JOIN users u
ON CONFLICT DO NOTHING;

-- Pending phase approval (HARBOR-RV: NEW_REQUEST → PROPOSAL)
INSERT INTO phase_approval_requests (project_id, from_phase, to_phase, requested_by, status, comment)
VALUES (
    (SELECT id FROM projects WHERE code = 10003),
    'NEW_REQUEST',
    'PROPOSAL',
    (SELECT id FROM users WHERE username = 's.visser'),
    'PENDING',
    'Please review risks and complexity before moving to proposal.'
);

-- ── Seed notifications (mirrors the wireframe) ─────────────────

INSERT INTO notifications (recipient_id, actor_id, project_id, type, entity_type, entity_id, message, read, created_at)
VALUES
    -- TODAY
    (
        (SELECT id FROM users WHERE username = 's.visser'),
        (SELECT id FROM users WHERE username = 'm.hassan'),
        (SELECT id FROM projects WHERE code = 10002),
        'MENTION', 'log', (SELECT id FROM update_logs WHERE content = 'Project kicked off. Floor plan draft started by Mohamed.' LIMIT 1),
        'M. de Vries mentioned you in A16 Highway Infrastructure Expansion',
        FALSE, NOW() - INTERVAL '2 hours'
    ),
    (
        (SELECT id FROM users WHERE username = 's.visser'),
        (SELECT id FROM users WHERE username = 's.visser'),
        (SELECT id FROM projects WHERE code = 10001),
        'TASK_ASSIGNED', 'milestone_task', (SELECT id FROM milestone_tasks WHERE title = 'Submit permit application' LIMIT 1),
        'You were assigned the task "Submit permit application"',
        FALSE, NOW() - INTERVAL '3 hours'
    ),
    (
        (SELECT id FROM users WHERE username = 's.visser'),
        NULL,
        (SELECT id FROM projects WHERE code = 10001),
        'TASK_OVERDUE', 'milestone_task', (SELECT id FROM milestone_tasks WHERE title = 'Draft environmental report' LIMIT 1),
        'Task "Draft environmental report" is overdue',
        FALSE, NOW() - INTERVAL '5 hours'
    ),
    (
        (SELECT id FROM users WHERE username = 's.visser'),
        (SELECT id FROM users WHERE username = 'm.hassan'),
        (SELECT id FROM projects WHERE code = 10001),
        'PHASE_CHANGED', 'project', (SELECT id FROM projects WHERE code = 10001),
        'Office Renovation Den Haag advanced to Execution',
        FALSE, NOW() - INTERVAL '6 hours'
    ),
    -- YESTERDAY
    (
        (SELECT id FROM users WHERE username = 's.visser'),
        (SELECT id FROM users WHERE username = 'm.hassan'),
        (SELECT id FROM projects WHERE code = 10001),
        'LOG_ADDED', 'log', (SELECT id FROM update_logs WHERE content = 'Site survey completed. Report being drafted.' LIMIT 1),
        'A. Jansen added a new entry to the log on Office Renovation Den Haag',
        TRUE, NOW() - INTERVAL '1 day'
    ),
    (
        (SELECT id FROM users WHERE username = 's.visser'),
        (SELECT id FROM users WHERE username = 'm.hassan'),
        (SELECT id FROM projects WHERE code = 10002),
        'TASK_COMPLETED', 'milestone_task', (SELECT id FROM milestone_tasks WHERE title = 'Invite all 3 provincial leads' LIMIT 1),
        'Task "Invite all 3 provincial leads" was completed',
        TRUE, NOW() - INTERVAL '1 day'
    );
