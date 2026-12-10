# REST Client tests

Start Postgres.app and run `npm run dev` from the project root. Open a request file in VS Code and click **Send Request** above each request. The files default to localhost. Leave REST Client's cookie jar enabled so it can reuse the session cookie. Run only one flow at a time because logins and logouts change the active session for that host.

| File | What it tests |
| --- | --- |
| [auth.http](auth.http) | Registration, login, signed-in profile, and logout |
| [users.http](users.http) | Administrator access to user search, lookup, update, and deletion |
| [projects.http](projects.http) | Project creation, search, update, task list, statistics, and deletion |
| [tasks.http](tasks.http) | Task creation, filtering, updates with optimistic locking, and cleanup |
| [ownership.http](ownership.http) | Phase 8 checks across Alice and Bob, plus the owner's stale-version check |
| [security.http](security.http) | Phase 9 origin, CSRF, logout, and separate rate-limit checks |
| [testing.http](testing.http) | Phase 10 walkthrough, including pgAdmin checks, session expiry, restart, and authorization |

## Local test passwords

REST Client reads `$dotenv` variables from an `.env` file next to the request file. On macOS, link that location to the existing root `.env` from the project root:

```sh
ln -s ../.env rest-client/.env
```

If the link already exists, you can reuse it. Keep `PHASE8_ALICE_PASSWORD` and `PHASE8_BOB_PASSWORD` in the root `.env`. The requests use `alice-new@example.com` and `admin@example.com` by default. Change the email variables in each file if you use different test accounts. The admin user must already have the `ADMIN` role for the user management tests.

Run named setup requests before the requests that reference their results. Each feature file creates the disposable records it needs or signs in using the configured test accounts. In the ownership flow, check `/auth/me` after switching accounts before sending the write or delete tests.
