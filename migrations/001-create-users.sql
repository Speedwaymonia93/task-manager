CREATE TABLE users (
    -- PostgreSQL generates a UUID when an INSERT omits the primary key.
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    -- Every user must have an email, and no two rows can use the same value.
    email TEXT NOT NULL UNIQUE,
    -- Store the creation time as an instant. NOW() supplies a default when an INSERT omits it.
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);