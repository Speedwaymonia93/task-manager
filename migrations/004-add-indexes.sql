-- Up Migration
CREATE INDEX projects_owner_id_idx ON projects (owner_id);
CREATE INDEX tasks_project_id_idx ON tasks (project_id);
CREATE INDEX tasks_assignee_id_idx ON tasks (assignee_id);

-- Down Migration
DROP INDEX tasks_assignee_id_idx;
DROP INDEX tasks_project_id_idx;
DROP INDEX projects_owner_id_idx;