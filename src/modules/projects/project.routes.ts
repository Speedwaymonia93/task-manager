// Map project URLs and HTTP methods to controller functions.
import { Router } from "express";

import * as controller from "./project.controller.js";

export const projectRouter = Router();

projectRouter.get("/", controller.getProjects);

projectRouter.get("/:id", controller.getProject);

projectRouter.post("/", controller.createProject);

projectRouter.delete("/:id", controller.deleteProject);

projectRouter.patch("/:id", controller.updateProject);

projectRouter.get("/:id/tasks", controller.getProjectWithTasks);

projectRouter.get("/:id/statistics", controller.getProjectWithStatistics);
