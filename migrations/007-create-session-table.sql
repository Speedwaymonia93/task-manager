-- Up Migration
CREATE TABLE public."session" (
    sid VARCHAR PRIMARY KEY,
    sess JSON NOT NULL,
    expire TIMESTAMP(6) NOT NULL
);

CREATE INDEX "IDX_session_expire"
    ON public."session" (expire);

-- Down Migration
DROP TABLE public."session";