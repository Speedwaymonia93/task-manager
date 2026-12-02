-- Create the parent tables first so later foreign keys can reference them.
CREATE TABLE users (
    -- PostgreSQL generates a UUID when an INSERT omits the primary key.
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    -- Every user must have an email, and no two rows can use the same value.
    email TEXT NOT NULL UNIQUE,
    -- Store the creation time as an instant. NOW() supplies a default when an INSERT omits it.
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    -- Each project requires an existing user as its owner. A user can own multiple projects.
    owner_id UUID NOT NULL REFERENCES users(id),
    name TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE tasks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    -- A task requires a project. Deleting the project also deletes its tasks.
    project_id UUID NOT NULL
        REFERENCES projects(id) ON DELETE CASCADE,

    -- A task can be unassigned. Deleting its assignee clears this foreign key and keeps the task.
    assignee_id UUID
        REFERENCES users(id) ON DELETE SET NULL,

    -- Require a title with at least one character after trimming surrounding spaces.
    title TEXT NOT NULL
        CHECK (length(trim(title)) > 0),

    -- Allow NULL for tasks without a description.
    description TEXT,

    -- Apply TODO by default and reject values outside the allowed status list.
    status TEXT NOT NULL DEFAULT 'TODO'
        CHECK (
            status IN ('TODO', 'IN_PROGRESS', 'DONE')
        ),

    -- Apply MEDIUM by default and reject values outside the allowed priority list.
    priority TEXT NOT NULL DEFAULT 'MEDIUM'
        CHECK (
            priority IN ('LOW', 'MEDIUM', 'HIGH')
        ),

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    -- This default sets the initial timestamp. UPDATE statements must set it explicitly to record later changes.
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);