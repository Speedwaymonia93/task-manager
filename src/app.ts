import { projectRouter } from "./modules/projects/project.routes.js";
import express from "express";
import { pool } from "./config/database.js";
import { taskRouter } from "./modules/tasks/task.routes.js";
import { userRouter } from "./modules/users/user.routes.js";
import { errorHandler } from "./middleware/error.middleware.js";
import { logger } from "./middleware/logger.middleware.js";
// Configure HTTP routes separately from starting the server in server.ts.
export const app = express();

app.use(logger);

app.use(
  express.json({
    limit: "100kb",
  }),
);

// Express passes the incoming request and outgoing response to the handler. This route checks the API itself.
app.get("/health", (_req, res) => {
  res.status(200).json({
    status: "ok",
  });
});

app.get("/health/db", async (_req, res) => {
  try {
    // A minimal query checks that the API can connect to PostgreSQL and execute SQL.
    await pool.query("SELECT 1");

    res.json({
      database: "connected",
    });
  } catch {
    // 503 signals that the API is up but its database dependency is unavailable.
    res.status(503).json({
      database: "unavailable",
    });
  }
});

app.use("/api/v1/tasks", taskRouter);
app.use("/api/v1/projects", projectRouter);
app.use("/api/v1/users", userRouter);

app.use((_req, res) => {
  res.status(404).json({
    error: "Route not found",
  });
});

app.use(errorHandler);
