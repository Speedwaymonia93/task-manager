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