ALTER TABLE projects
    ADD COLUMN IF NOT EXISTS closed_by_id BIGINT;

ALTER TABLE projects
    ADD CONSTRAINT fk_projects_closed_by
        FOREIGN KEY (closed_by_id) REFERENCES users (id);

CREATE INDEX IF NOT EXISTS idx_projects_closed_by ON projects (closed_by_id);
