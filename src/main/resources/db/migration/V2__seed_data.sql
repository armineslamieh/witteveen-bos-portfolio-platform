-- ============================================================
-- V2__seed_data.sql
-- Seeds: 1 client, 3 users (one per role), 2 projects
-- (one complex, one non-complex), tasks, logs, risks, lessons
-- ============================================================

-- 1. Client
INSERT INTO clients (name, email, phone) VALUES
    ('Rijkswaterstaat', 'contact@rijkswaterstaat.nl', '+31 70 000 0000');

-- 2. Users (one per role)
INSERT INTO users (username, full_name, email, password_hash, role) VALUES
    ('j.bakker',    'Jan Bakker',    'j.bakker@wbpp.nl',    crypt('password123', gen_salt('bf', 12)), 'DIRECTOR'),
    ('s.visser',    'Sara Visser',   's.visser@wbpp.nl',    crypt('password123', gen_salt('bf', 12)), 'PROJECT_LEADER'),
    ('m.hassan',    'Mohamed Hassan','m.hassan@wbpp.nl',    crypt('password123', gen_salt('bf', 12)), 'TEAM_MEMBER'),
    ('a.vermeulen', 'Annette Vermeulen', 'a.vermeulen@wbpp.nl', crypt('password123', gen_salt('bf', 12)), 'DEPARTMENT_LEADER');

-- 3. Projects

-- Non-complex project (is_complex = false, no complexity fields needed)
INSERT INTO projects (
    code, name, short_name, description,
    is_complex, phase, country,
    client_id, lead_user_id,
    budget, budget_spent
) VALUES (
    10001,
    'Office Renovation Den Haag',
    'RENOV-DH',
    'Simple interior renovation of 3rd floor office space.',
    FALSE,
    'EXECUTION',
    'Netherlands',
    (SELECT id FROM clients WHERE name = 'Rijkswaterstaat'),
    (SELECT id FROM users  WHERE username = 's.visser'),
    75000.00, 22000.00
);

-- Complex project (is_complex = true, complexity fields filled in)
INSERT INTO projects (
    code, name, short_name, description,
    complexity_description, complexity_rating,
    is_complex, phase, country,
    client_id, lead_user_id,
    budget, budget_spent
) VALUES (
    10002,
    'A16 Highway Infrastructure Expansion',
    'A16-EXP',
    'Large-scale highway expansion including 4 new bridges and tunnel work.',
    'Multi-stakeholder coordination across 3 provinces, environmental permits required, heavy machinery logistics.',
    'VERY_HIGH',
    TRUE,
    'PROPOSAL',
    'Netherlands',
    (SELECT id FROM clients WHERE name = 'Rijkswaterstaat'),
    (SELECT id FROM users  WHERE username = 's.visser'),
    4500000.00, 150000.00
);

-- 4. Project Members
-- Both projects get all users as members
INSERT INTO project_members (project_id, user_id, member_role)
SELECT
    p.id,
    u.id,
    CASE u.role
        WHEN 'DIRECTOR'        THEN 'DIRECTOR'
        WHEN 'PROJECT_LEADER'  THEN 'PROJECT_LEADER'
        ELSE                        'TEAM_MEMBER'
    END
FROM projects p
CROSS JOIN users u
ON CONFLICT DO NOTHING;

-- 5. Tasks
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

-- 6. Update Logs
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

-- 7. Risks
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

-- 8. Lessons Learned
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

-- 9. Closure Checklist (for the non-complex project)
INSERT INTO closure_checklist (project_id, item_key, checked) VALUES
    ((SELECT id FROM projects WHERE code = 10001), 'FINAL_REPORT',    TRUE),
    ((SELECT id FROM projects WHERE code = 10001), 'CLIENT_SIGNOFF',  FALSE),
    ((SELECT id FROM projects WHERE code = 10001), 'BUDGET_APPROVED', TRUE);

-- 10. Pending Phase Approval
INSERT INTO phase_approval_requests (
    project_id,
    from_phase,
    to_phase,
    requested_by,
    status,
    comment
) VALUES (
    (SELECT id FROM projects WHERE code = 10001),
    'EXECUTION',
    'EVALUATION',
    (SELECT id FROM users WHERE username = 's.visser'),
    'PENDING',
    'Ready for department leader review.'
);
