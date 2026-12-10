# Deploy PostgreSQL-backed sessions on Render

## 1. Add the session table migration

Create `migrations/007-create-session-table.sql`:

```sql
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
```

This matches the columns and expiration index used by the installed `connect-pg-simple` package. Rolling back drops the stored sessions and signs users out. Test first on a migrated practice database where `public.session` is absent. If the store already created that table in a target database, compare its structure before applying 007 there. Dropping an existing session table invalidates its sessions.

## 2. Configure Express and the session store

In [app.ts](../src/app.ts), keep the production proxy setting immediately after creating the app. Render terminates HTTPS before forwarding the request to Express, so the app needs to recognize the original protocol to issue a secure cookie.

```ts
export const app = express();

if (app.get("env") === "production") {
  app.set("trust proxy", 1);
}
```

Keep `app.use(sessionMiddleware)` before `app.use("/api/v1/auth", authRouter)`.

In [session.ts](../src/config/session.ts), set `createTableIfMissing: !isProduction`. Local development can still create the table automatically. Render uses the table from migration 007. Keep the cookie settings `secure: isProduction`, `httpOnly: true`, `sameSite: "lax"`, and `path: "/"`. The production cookie name is `__Host-task.sid`.

## 3. Test locally and configure Render

Apply the migration to the practice database and build:

```sh
node --env-file=.env.migrations ./node_modules/node-pg-migrate/bin/node-pg-migrate.js up \
  --database-url-var MIGRATION_DATABASE_URL
npm run build
```

In **Render → web service → Environment**, keep `DATABASE_URL` set to the database's Internal Database URL. Set `NODE_ENV=production`, `APP_ORIGIN=https://task-manager-0oog.onrender.com` for the same-origin deployment, and `SESSION_SECRET` to a separate randomly generated production secret. Use **Save only** to stage the settings before deployment.

```sh
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Paste the generated value directly into Render. Keep it out of Git and shared logs.

## 4. Migrate the hosted database before deploying

If migration 006 is pending, check for case-insensitive duplicate emails on the hosted database before it creates the unique index:

```sql
SELECT lower(email), count(*)
FROM users
GROUP BY lower(email)
HAVING count(*) > 1;
```

From your Mac, use the Render PostgreSQL **External Database URL**. Run the following from the branch containing 007 before merging into an auto-deployed `main`. Paste the URL at the hidden prompt. This applies all pending migrations, including 006 if needed.

```zsh
(
  read -rs 'HOSTED_DATABASE_URL?Paste the Render External Database URL and press Enter: '
  printf '\n'

  HOSTED_DATABASE_URL="$(
    HOSTED_DATABASE_URL="$HOSTED_DATABASE_URL" node -e '
      const url = new URL(process.env.HOSTED_DATABASE_URL);
      url.searchParams.set("sslmode", "verify-full");
      process.stdout.write(url.href);
    '
  )" || exit 1

  HOSTED_DATABASE_URL="$HOSTED_DATABASE_URL" npm run migrate -- up \
    --database-url-var HOSTED_DATABASE_URL
)
```

Confirm migration 007 is recorded in `public.pgmigrations` and that the table exists:

```sql
SELECT name FROM public.pgmigrations WHERE name = '007-create-session-table';
SELECT to_regclass('public.session');
```

Deploy the branch after the migrations succeed. Verify `GET /health/db`, then log in over HTTPS with a test account. Expect `Set-Cookie` for `__Host-task.sid` with `Secure`, `HttpOnly`, and `Path=/`. Send `GET /api/v1/auth/me` using the same cookie jar and expect the authenticated profile.

[Render PostgreSQL connections](https://render.com/docs/postgresql-creating-connecting) · [Render session guidance](https://render.com/articles/how-to-implement-authentication-and-authorization)
