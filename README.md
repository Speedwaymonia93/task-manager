# Task Manager

## Backend reading guide

Start with [server.ts](src/server.ts), which starts the HTTP listener, and [app.ts](src/app.ts), which configures Express and registers the health routes. The database health route uses the PostgreSQL connection pool in [database.ts](src/config/database.ts).

For tasks, follow the [service](src/modules/tasks/task.service.ts) to the [repository](src/modules/tasks/task.repository.ts) and then to the [SQL schema](src/database/schema.sql). The service handles outcomes such as a missing task, the repository runs SQL, and PostgreSQL enforces constraints. The task routes, controller, and runtime validation files are placeholders. The health routes are the current HTTP entry points.

The scripts in `package.json` cover four parts of the development workflow:

| Command | What it does |
| --- | --- |
| `npm run dev` | Loads `.env` and runs the TypeScript entry point with automatic restarts. |
| `npm run typecheck` | Checks TypeScript without writing compiled files. |
| `npm run build` | Compiles TypeScript from `src` into `dist`. |
| `npm start` | Starts the compiled server. Supply the environment variables separately when using this command. |

`.gitignore` keeps local credentials in `.env`, installed dependencies, build output, and coverage output out of source control. `package-lock.json` records the exact resolved dependency versions.

## Connect to local PostgreSQL in pgAdmin

1. Open **Postgres.app** and make sure your PostgreSQL server is running.
2. Open **pgAdmin 4**. In the sidebar, right-click **Servers → Register → Server…**.
3. Use the settings below to register each connection. Enter the name on the **General** tab and the other fields on the **Connection** tab. Click **Save**.

| Field | Admin connection | Task Manager connection |
| --- | --- | --- |
| Name | `Local PostgreSQL` | `Task App` |
| Host name/address | `127.0.0.1` | `127.0.0.1` |
| Port | `5432` | `5432` |
| Maintenance database | `postgres` | `task_management` |
| Username | `monikastrzalka` | `task_app` |
| Password | Your PostgreSQL admin password | The password you set for `task_app` |

Both entries connect to the same local PostgreSQL server. Use **Local PostgreSQL** to manage databases and login roles. Use **Task App** to work in `task_management` with the same permissions as the application.

If you already registered a connection, expand it in the sidebar or right-click it and choose **Connect Server…**. If your server still uses Postgres.app's default passwordless authentication, the password can be left blank and Postgres.app may ask you to allow pgAdmin to connect. If you enabled password authentication, enter the password for the PostgreSQL role in the table above.

## Open a database and verify the connection

1. Expand **Servers → Task App → Databases** and right-click **task_management → Query Tool**.
2. Run the following query and check that it returns `task_app` and `task_management`.

   ```sql
   SELECT current_user, current_database();
   ```

3. Browse tables under **task_management → Schemas → public → Tables**. To see the rows, right-click a table and choose **View/Edit Data → All Rows**.

To open another database you already created, expand **Local PostgreSQL → Databases** and open **Query Tool** on that database. If it is missing from the list, right-click **Databases → Refresh**. To connect to a different PostgreSQL server, register another entry with that server's host, port, database, and login.

## Run the SQL files in pgAdmin

Open **Query Tool** on `task_management` under **Task App**. Use the folder icon to open [schema.sql](src/database/schema.sql) and click **Execute**. Run the schema only when setting up an empty database. After it succeeds, open and execute [seed.sql](src/database/seed.sql) to load sample data. Check the **Messages** tab after each script and refresh **Tables** to see the schema.

If a connection is refused, check that Postgres.app is running and confirm the server's port. If you see `password authentication failed`, check the username and password for that specific connection.
