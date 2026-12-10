import type { NextFunction, Request, Response } from "express";

import { AppError } from "../errors/AppError.js";
import type { PublicUser, UserRole } from "../modules/auth/auth.types.js";

export function authorize(...roles: UserRole[]) {
  return (
    _req: Request,
    res: Response<unknown, { user?: PublicUser }>,
    next: NextFunction,
  ) => {
    const user = res.locals.user;

    if (!user) {
      throw new AppError(401, "Authentication required");
    }

    if (!roles.includes(user.role)) {
      throw new AppError(403, "Access denied");
    }

    next();
  };
}