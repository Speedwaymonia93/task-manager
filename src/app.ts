import { projectRouter } from "./modules/projects/project.routes.js";
import express from "express";
import { pool } from "./config/database.js";
import { taskRouter } from "./modules/tasks/task.routes.js";
import { userRouter } from "./modules/users/user.routes.js";
import { errorHandler } from "./middleware/error.middleware.js";
import { logger } from "./middleware/logger.middleware.js";
import { authRouter } from "./modules/auth/auth.routes.js";
import { sessionMiddleware } from "./config/session.js";
import { authenticate } from "./middleware/authenticate.middleware.js";
import { authorize } from "./middleware/authorize.middleware.js";
import { verifyCsrf, verifyOrigin } from "./middleware/csrf.middleware.js";

// Configure HTTP routes separately from starting the server in server.ts.
export const app = express();
if (app.get("env") === "production") {
  app.set("trust proxy", 1);
}

app.use(logger);
app.use(express.json({ limit: "100kb" }));
app.use(verifyOrigin);
app.use(sessionMiddleware);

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

// routes before authorisation middleware, not preotected, everyone can access them
// app.use("/api/v1/auth", authRouter);
// app.use("/api/v1/tasks", taskRouter);
// app.use("/api/v1/projects", projectRouter);
// app.use("/api/v1/users", userRouter);

// routes after authorisation middleware, protected, only authenticated users can access them
// and without csrf
// app.use("/api/v1/auth", authRouter);
// app.use("/api/v1/projects", authenticate, projectRouter);
// app.use("/api/v1/tasks", authenticate, taskRouter);
// app.use("/api/v1/users", authenticate, authorize("ADMIN"), userRouter);

// routes after authorisation middleware, protected, only authenticated users can access them
// with csrf
app.use("/api/v1/auth", authRouter);
app.use("/api/v1/projects", authenticate, verifyCsrf, projectRouter);
app.use("/api/v1/tasks", authenticate, verifyCsrf, taskRouter);
app.use("/api/v1/users", authenticate, authorize("ADMIN"), verifyCsrf, userRouter);

app.use((_req, res) => {
  res.status(404).json({
    error: "Route not found",
  });
});

app.use(errorHandler);
