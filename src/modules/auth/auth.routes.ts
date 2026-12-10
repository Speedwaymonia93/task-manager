import { Router } from "express";
import * as controller from "./auth.controller.js";
import { authenticate } from "../../middleware/authenticate.middleware.js";
import { verifyCsrf } from "../../middleware/csrf.middleware.js";
import { loginLimiter, registerLimiter } from "../../middleware/rate-limit.middleware.js";

export const authRouter = Router();

authRouter.post("/register", registerLimiter, controller.register);
authRouter.post("/login", loginLimiter, controller.login);
authRouter.get("/me", authenticate, controller.me);
authRouter.post("/logout", authenticate, verifyCsrf, controller.logout);
