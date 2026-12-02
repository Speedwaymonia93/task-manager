-- Up Migration
ALTER TABLE tasks
ADD COLUMN version INTEGER NOT NULL DEFAULT 1;

-- Down Migration
ALTER TABLE tasks
DROP COLUMN version;