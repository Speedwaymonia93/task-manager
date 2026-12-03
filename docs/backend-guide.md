# Task Manager backend guide

The API manages users, projects, and tasks in PostgreSQL. Express handles HTTP, Zod validates incoming data, services decide what an operation means, and repositories use Prisma Client to read and write rows. PostgreSQL enforces constraints even when data is changed outside the API.

## Follow one request

`PATCH /api/v1/tasks/:id` with `{"description":null}` shows the layers working together:

1. `app.ts` parses the JSON body and dispatches to `taskRouter`.
2. `task.routes.ts` selects `task.controller.updateTask`. The controller validates the UUID in the path and the body with `updateTaskSchema`.
3. `task.service.updateTask` asks the repository to update the row. A missing row becomes an `AppError(404, "Task not found")`.
4. `task.repository.update` calls `prisma.tasks.updateManyAndReturn`. It matches the ID, clears the description, and sets `updated_at`. An omitted description leaves the stored value in place.
5. The controller returns the updated task as JSON. If an error was thrown, Express passes it to `errorHandler`.

## Startup, configuration, and middleware

| File | What it does and why |
| --- | --- |
| [server.ts](../src/server.ts) | Imports the configured app and calls `listen` on `0.0.0.0`, using `PORT` or `3000`. Keeping the listener here lets other code import the app without binding a port. The commented example illustrates the earlier Node HTTP implementation. |
| [app.ts](../src/app.ts) | Creates the Express app, installs logging and JSON parsing with a 100 KB limit, and mounts the three resource routers. `GET /health` checks the HTTP process. `GET /health/db` runs `SELECT 1` through the raw PostgreSQL pool and returns 503 on failure. The fallback route returns 404, followed by the error middleware. A passing database health check does not verify that the application tables exist. |
| [config/prisma.ts](../src/config/prisma.ts) | Reads `DATABASE_URL` and exports one Prisma Client using the PostgreSQL adapter. Repositories share this instance. |
| [config/database.ts](../src/config/database.ts) | Exports the raw `pg` connection pool still used by the database health check. It requires the same environment variable and logs idle-client errors. |
| [errors/AppError.ts](../src/errors/AppError.ts) | Extends `Error` with an HTTP status code. This lets a service describe a missing resource without depending on Express. |
| [middleware/logger.middleware.ts](../src/middleware/logger.middleware.ts) | `logger` records a start time, calls `next()`, and logs method, path, status, and elapsed time when the response finishes. |
| [middleware/error.middleware.ts](../src/middleware/error.middleware.ts) | `errorHandler` returns 400 for Zod validation failures or malformed JSON, uses the status carried by `AppError`, and maps foreign-key or uniqueness violations to 409. It logs unexpected errors and returns a generic 500. If headers were already sent, it delegates to Express. |
| [middleware/not-found.middleware.ts](../src/middleware/not-found.middleware.ts) | Placeholder for a standalone 404 handler. The active fallback is inline in `app.ts`. |

## Functions shared by the resource modules

| Request | Controller and service | Repository | Success |
| --- | --- | --- | --- |
| `GET /` | `getUsers`, `getProjects`, or `getTasks` parses query filters and forwards them through the service. | `findAll` filters, sorts by `created_at DESC, id DESC`, and applies pagination. | 200 and an array |
| `GET /:id` | `getUser`, `getProject`, or `getTask` validates the UUID. The service turns a missing row into 404. | `findById` uses `findUnique` and returns a row or `null`. | 200 and the record |
| `POST /` | `createUser`, `createProject`, or `createTask` validates the body and passes it through the service. | `create` writes the row and returns generated fields along with the supplied values. | 201, record, and `Location` header |
| `PATCH /:id` | `updateUser`, `updateProject`, or `updateTask` validates the UUID and partial body. The service returns 404 for a missing row. | `update` uses `updateManyAndReturn` and takes its first row, or returns `null`. The primary key limits the update to one record. | 200 and the updated record |
| `DELETE /:id` | `deleteUser`, `deleteProject`, or `deleteTask` validates the UUID. The service returns 404 if nothing was removed. | `remove` uses `deleteMany` and returns whether its affected-row count is positive. | 204 with no body |

All three list schemas default to page 1 and limit 10. The limit is capped at 100. Query parameters arrive as strings and Zod coerces the pagination values to integers. Prisma's `skip` is `(page - 1) * limit`. The UUID tie-breaker gives rows with the same timestamp a consistent order.

### Users

- [user.routes.ts](../src/modules/users/user.routes.ts) wires the five standard routes under `/api/v1/users`.
- [user.controller.ts](../src/modules/users/user.controller.ts) validates input and writes HTTP responses. [user.service.ts](../src/modules/users/user.service.ts) forwards list and create calls and handles missing-user results for lookup, update, and deletion.
- [user.schema.ts](../src/modules/users/user.schema.ts) exports `userIdSchema`, `createUserSchema` for email and nonblank name, `updateUserSchema` for a nonempty partial update, and `userQuerySchema` for search and pagination.
- [user.repository.ts](../src/modules/users/user.repository.ts) uses `prisma.users`. `findAll` matches search against either name or email, case-insensitively. PostgreSQL enforces unique email values and can block deletion if a user owns a project.
- [user.types.ts](../src/modules/users/user.types.ts) defines the row shape and create/update inputs. PostgreSQL generates the ID and creation timestamp.

### Projects

- [project.routes.ts](../src/modules/projects/project.routes.ts) wires the five standard routes plus `GET /:id/tasks` and `GET /:id/statistics` under `/api/v1/projects`.
- [project.controller.ts](../src/modules/projects/project.controller.ts) implements the standard handlers plus `getProjectWithTasks` and `getProjectWithStatistics`. Both validate the project UUID before calling the service.
- [project.service.ts](../src/modules/projects/project.service.ts) handles the standard operations. `getProjectTasks` and `getProjectStatistics` first call `getProject` so a missing project returns 404. They then call the task repository or project repository respectively.
- [project.schema.ts](../src/modules/projects/project.schema.ts) exports `projectIdSchema`, `createProjectSchema` for an owner UUID and trimmed name, `updateProjectSchema` for a nonempty partial update, and `projectQuerySchema` for search and pagination.
- [project.repository.ts](../src/modules/projects/project.repository.ts) uses `prisma.projects` for CRUD and name search. `getStatistics` groups the project's tasks by status and returns `total`, `todo`, `in_progress`, and `done`, filling missing groups with zero. `createProjectWithTask` wraps both inserts in a transaction so they succeed or roll back together. That helper currently has no HTTP route.
- [project.types.ts](../src/modules/projects/project.types.ts) defines a project row and the inputs for creating or updating `owner_id` and `name`.

### Tasks

- [task.routes.ts](../src/modules/tasks/task.routes.ts) wires the five standard routes under `/api/v1/tasks`.
- [task.controller.ts](../src/modules/tasks/task.controller.ts) reads query, path, or body input and sends the response. [task.service.ts](../src/modules/tasks/task.service.ts) delegates database operations and turns missing tasks into 404s.
- [task.schema.ts](../src/modules/tasks/task.schema.ts) exports `taskIdSchema`, `createTaskSchema` for a project UUID, title, optional description, and optional priority, and `updateTaskSchema` for a nonempty patch to title, description, status, or priority. `taskQuerySchema` validates status, priority, title search, and pagination.
- [task.repository.ts](../src/modules/tasks/task.repository.ts) uses `prisma.tasks`. `findAll` combines exact status/priority filters with case-insensitive title search. `findByProjectId` returns all matching tasks for one project in newest-first order. `toTask` narrows Prisma's string types for status and priority based on PostgreSQL's CHECK constraints. `update` sets `updated_at` on each write.
- [task.types.ts](../src/modules/tasks/task.types.ts) defines task status and priority unions, row shape, and distinct create/update inputs. The row returned by Prisma includes `version`, which the declared `Task` type currently omits.

## Database schema and tooling

- [prisma/schema.prisma](../prisma/schema.prisma) describes the introspected tables and their relations. A user can own projects, each project can contain tasks, and a task may have an assignee. Deleting a project cascades to its tasks. Deleting a user who is only a task assignee clears the assignment.
- [prisma7.config.ts](../prisma7.config.ts) loads `.env` and identifies the schema and datasource for Prisma CLI commands. `prisma db pull` reads the database structure. `prisma generate` creates the typed client in `src/generated/prisma`, which Git ignores.
- [migrations](../migrations) is the replayable schema history managed by `node-pg-migrate`. In order, migrations 001–003 create the three tables, 004 adds indexes, and 005 adds the task version column. `pgmigrations` records what ran. Prisma Client can query the schema while this tool owns migrations. A migration baseline is needed only if you later hand migration ownership to Prisma Migrate.
- [schema.sql](../src/database/schema.sql) is the original SQL learning reference. It shows defaults, foreign keys, and CHECK constraints. [seed.sql](../src/database/seed.sql) inserts example rows and illustrates joins, aggregation, and a transaction rolled back after a practice update. Run it on a database intended for sample data.
- [package.json](../package.json) defines the app scripts and dependencies. [package-lock.json](../package-lock.json) records resolved versions for reproducible installs. [tsconfig.json](../tsconfig.json) sets strict checks, NodeNext module resolution, and output from `src` to `dist`. [.gitignore](../.gitignore) excludes credentials, dependencies, build output, and generated Prisma files.

## Local workflow

From a clean checkout, install dependencies, configure `DATABASE_URL` for your local PostgreSQL database, and generate the client before checking or compiling:

```sh
npm ci
npx prisma generate
npm run typecheck
npm run build
npm run dev
```

For a fresh database, apply the migrations before testing CRUD. Check `GET /health/db`, then list users, projects, or tasks. To create linked records, make a user first, use that UUID as the project's `owner_id`, then use the project's UUID as the task's `project_id`. `npm start` runs the compiled server and expects the environment to supply `DATABASE_URL`.

## Code review findings

1. **Clean builds need Prisma generation.** The generated client is ignored by Git and source files import it, but `npm run build` only runs `tsc`. Add client generation before compilation on any clean checkout or deployment of this branch. Provide the required environment variable wherever the Prisma CLI loads its configuration.
2. **Task updates can overwrite another edit.** Migration 005 adds `version`, but the request schema does not accept an expected version and the updater matches only `id`. To finish optimistic locking, carry the expected version through the controller and service, match it and increment it in the same write, and distinguish a missing task from a stale version.
3. **Prisma's index metadata differs from migration 004.** The introspected schema uses different names for the task foreign-key indexes and lists a composite project/status index. Migration 004 creates a project-owner index that the Prisma schema omits. Compare the database you intend to use with the migration history before adopting Prisma Migrate.
4. **Database health and CRUD use different clients.** The health route can pass through the raw pool even if Prisma CRUD fails. Consider probing the shared Prisma client instead. The task repository also still imports the raw pool despite using Prisma for all its operations.
5. **The API has no authentication or ownership checks.** Resource routes accept requests from any caller who can reach them. User and project IDs express relationships in PostgreSQL. They do not prove who is making a request. This matters before exposing real data or writes on a public deployment.
6. **The error middleware repeats a branch.** The code guard is nested inside itself, and the raw foreign-key code is checked twice. Flatten the block to one guard and one condition per error family.
