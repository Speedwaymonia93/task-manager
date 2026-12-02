-- insert some data to the table 
-- Load sample rows into a fresh schema. Running this again hits the unique email constraint.
INSERT INTO users (name, email)
VALUES
    ('Alice', 'alice@example.com'),
    ('Bob', 'bob@example.com');

-- Look up Alice by email and use her generated UUID as the project owner.
INSERT INTO projects (name, owner_id)
SELECT 'Backend Learning Project', id
FROM users
WHERE email = 'alice@example.com';

INSERT INTO tasks (title, project_id, priority)
-- Look up the project ID by name. Each matching project produces a task row.
SELECT 'Learn PostgreSQL', id, 'HIGH'
FROM projects
WHERE name = 'Backend Learning Project';

INSERT INTO tasks (title, project_id, priority)
SELECT 'Build Express API', id, 'MEDIUM'
FROM projects
WHERE name = 'Backend Learning Project';

-- check if data was inserted to the table
SELECT * FROM users;
SELECT * FROM projects;
SELECT * FROM tasks;

-- Retrieve tasks and their project names
SELECT
    tasks.id,
    tasks.title,
    tasks.status,
    projects.name AS project_name
FROM tasks
-- An INNER JOIN returns only rows with a matching project.
INNER JOIN projects
    ON tasks.project_id = projects.id;

--Retrieve tasks and their optional assignees
SELECT
    tasks.title,
    tasks.status,
    users.name AS assignee
FROM tasks
-- A LEFT JOIN keeps unassigned tasks and returns NULL for their assignee name.
LEFT JOIN users
    ON tasks.assignee_id = users.id;

-- Count tasks by status
SELECT
    status,
    COUNT(*) AS total
FROM tasks
-- Produce one count per status present in the table.
GROUP BY status;


-- Retrieve high-priority tasks
SELECT *
FROM tasks
WHERE priority = 'HIGH'
-- Show the most recently created high-priority tasks first.
ORDER BY created_at DESC;


-- Practice a transaction
BEGIN;

-- Change the status inside the open transaction so the next SELECT can show the change.
UPDATE tasks
SET status = 'DONE'
WHERE title = 'Learn PostgreSQL';

SELECT * FROM tasks;

-- Undo the UPDATE inside BEGIN. Earlier seed inserts are outside this transaction.
ROLLBACK;