// Map user URLs and HTTP methods to controller functions.
import { Router } from "express";

import * as controller from "./user.controller.js";

export const userRouter = Router();

userRouter.get("/", controller.getUsers);

userRouter.get("/:id", controller.getUser);

userRouter.delete("/:id", controller.deleteUser);

userRouter.patch("/:id", controller.updateUser);
