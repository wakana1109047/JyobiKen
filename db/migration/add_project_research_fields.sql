ALTER TABLE projects
    ADD COLUMN IF NOT EXISTS details TEXT,
    ADD COLUMN IF NOT EXISTS category VARCHAR(50) NOT NULL DEFAULT 'その他',
    ADD COLUMN IF NOT EXISTS visibility VARCHAR(20) NOT NULL DEFAULT 'public';

CREATE INDEX IF NOT EXISTS idx_projects_year_status ON projects(academic_year, status);
CREATE INDEX IF NOT EXISTS idx_projects_category ON projects(category);
