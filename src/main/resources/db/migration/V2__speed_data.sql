-- V2__speed_data.sql
-- Seed helper: ensure every existing user is a member of at least one project.
-- Creates a demo project if no projects exist, then links all users to the first project.

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM projects) THEN
    INSERT INTO projects(code, name, short_name, description, complexity_description, complexity_rating, phase, project_type, country, created_at)
    VALUES (
      (SELECT COALESCE(MAX(code),10000) + 1 FROM projects),
      'Demo Project',
      'DEMO',
      'Auto-seeded demo project',
      'Auto-seeded complexity description (<=500 chars)',
      'MEDIUM',
      'NEW_REQUEST',
      'NON_COMPLEX',
      'Netherlands',
      NOW()
    );
  END IF;
END$$;

-- Link every user to the first project (idempotent)
INSERT INTO project_members(project_id, user_id, member_role)
SELECT (SELECT id FROM projects ORDER BY id LIMIT 1), u.id, 'TEAM_MEMBER'
FROM users u
ON CONFLICT DO NOTHING;

-- Optional: create a project_lead for the demo project if no lead is set
UPDATE projects p
SET lead_user_id = (SELECT id FROM users ORDER BY id LIMIT 1)
WHERE p.lead_user_id IS NULL
  AND p.id = (SELECT id FROM projects ORDER BY id LIMIT 1);
