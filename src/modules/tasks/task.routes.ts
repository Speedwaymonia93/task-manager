// Reserved for mapping task URLs and HTTP methods to controller functions.
import { Router } from "express";

import * as controller from "./task.controller.js";

export const taskRouter = Router();

taskRouter.get("/", controller.getTasks);

taskRouter.get("/:id", controller.getTask);

taskRouter.post("/", controller.createTask);

taskRouter.delete("/:id", controller.deleteTask);

taskRouter.patch("/:id", controller.updateTask);
