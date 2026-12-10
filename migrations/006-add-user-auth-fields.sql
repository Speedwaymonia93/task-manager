-- Up Migration
ALTER TABLE users
    ADD COLUMN password_hash TEXT,
    ADD COLUMN role TEXT NOT NULL DEFAULT 'USER'
        CHECK (role IN ('USER', 'ADMIN'));

CREATE UNIQUE INDEX users_email_lower_unique
    ON users (lower(email));

-- Down Migration
DROP INDEX users_email_lower_unique;

ALTER TABLE users
    DROP COLUMN role,
    DROP COLUMN password_hash;