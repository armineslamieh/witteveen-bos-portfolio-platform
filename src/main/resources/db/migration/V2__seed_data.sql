-- ============================================================
-- V2__seed_data.sql
-- Dev seed data — clients, users, projects, members,
-- tasks, logs, risks, lessons, checklists, approvals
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
        ('j.bakker',    'Jan Bakker',           'j.bakker@wbpp.nl',    crypt('password123', gen_salt('bf', 12)), 'DIRECTOR'),
        ('s.visser',    'Sara Visser',           's.visser@wbpp.nl',    crypt('password123', gen_salt('bf', 12)), 'PROJECT_LEADER'),
        ('m.hassan',    'Mohamed Hassan',        'm.hassan@wbpp.nl',    crypt('password123', gen_salt('bf', 12)), 'TEAM_MEMBER'),
        ('a.vermeulen', 'Annette Vermeulen',     'a.vermeulen@wbpp.nl', crypt('password123', gen_salt('bf', 12)), 'DEPARTMENT_LEADER')
    RETURNING id, username, role
),
proj_renov AS (
    INSERT INTO projects (
        code, name, short_name, description,
        is_complex, phase, country,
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
        'Netherlands',
        (SELECT id FROM seed_client),
        (SELECT id FROM seed_users WHERE username = 's.visser'),
        75000.00, 22000.00
    RETURNING id
),
proj_highway AS (
    INSERT INTO projects (
        code, name, short_name, description,
        complexity_description, complexity_rating,
        is_complex, phase, country,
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
        WHEN 'DIRECTOR'       THEN 'DIRECTOR'
        WHEN 'PROJECT_LEADER' THEN 'PROJECT_LEADER'
        ELSE                       'TEAM_MEMBER'
    END
FROM all_projects p
CROSS JOIN seed_users u
ON CONFLICT DO NOTHING;

-- Tasks
INSERT INTO project_tasks (project_id, title, description, assignee_id, done) VALUES
    (
        (SELECT id FROM projects WHERE code = 10001),
        'Create floor plan',
        'Draft updated floor plan with new desk layout.',
        (SELECT id FROM users WHERE username = 'm.hassan'),
        TRUE
    ),
    (
        (SELECT id FROM projects WHERE code = 10001),
        'Order furniture',
        'Place order for 20 desks and chairs.',
        (SELECT id FROM users WHERE username = 'm.hassan'),
        FALSE
    ),
    (
        (SELECT id FROM projects WHERE code = 10002),
        'Environmental impact assessment',
        'Commission EIA report from certified agency.',
        (SELECT id FROM users WHERE username = 's.visser'),
        FALSE
    ),
    (
        (SELECT id FROM projects WHERE code = 10002),
        'Stakeholder kickoff meeting',
        'Invite all 3 provincial leads to alignment session.',
        (SELECT id FROM users WHERE username = 's.visser'),
        TRUE
    );

-- Update logs
INSERT INTO update_logs (project_id, author_id, content) VALUES
    (
        (SELECT id FROM projects WHERE code = 10001),
        (SELECT id FROM users WHERE username = 's.visser'),
        'Project kicked off. Floor plan draft started by Mohamed.'
    ),
    (
        (SELECT id FROM projects WHERE code = 10002),
        (SELECT id FROM users WHERE username = 's.visser'),
        'Proposal phase started. EIA agency contacted.'
    );

-- Risks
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

-- Lessons learned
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

-- Closure checklist (non-complex project only)
INSERT INTO closure_checklist (project_id, item_key, checked) VALUES
    ((SELECT id FROM projects WHERE code = 10001), 'FINAL_REPORT',    TRUE),
    ((SELECT id FROM projects WHERE code = 10001), 'CLIENT_SIGNOFF',  FALSE),
    ((SELECT id FROM projects WHERE code = 10001), 'BUDGET_APPROVED', TRUE);

-- Pending phase approval (RENOV-DH: EXECUTION → EVALUATION)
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
        is_complex, phase, country,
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
        'Netherlands',
        demo_client.id,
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
        WHEN 'DIRECTOR'       THEN 'DIRECTOR'
        WHEN 'PROJECT_LEADER' THEN 'PROJECT_LEADER'
        ELSE                       'TEAM_MEMBER'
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