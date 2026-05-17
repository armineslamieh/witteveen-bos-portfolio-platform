-- ============================================================
-- V4__seed_demo_new_request_approval.sql
-- Demo new request with pending approval for risk and complexity review
-- ============================================================

WITH demo_client AS (
    INSERT INTO clients (name, email, phone)
    VALUES ('Delta Infra BV', 'info@deltainfra.nl', '+31 10 555 0101')
    RETURNING id
), demo_project AS (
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
        WHEN 'DIRECTOR' THEN 'DIRECTOR'
        WHEN 'PROJECT_LEADER' THEN 'PROJECT_LEADER'
        ELSE 'TEAM_MEMBER'
    END
FROM demo_project
CROSS JOIN users u
ON CONFLICT DO NOTHING;

INSERT INTO phase_approval_requests (
    project_id,
    from_phase,
    to_phase,
    requested_by,
    status,
    comment
) VALUES (
    (SELECT id FROM projects WHERE code = 10003),
    'NEW_REQUEST',
    'PROPOSAL',
    (SELECT id FROM users WHERE username = 's.visser'),
    'PENDING',
    'Please add initial risks during approval so the complexity preview can be reviewed.'
);