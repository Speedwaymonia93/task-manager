import type { Request, Response, NextFunction } from "express";

import { AppError } from "../errors/AppError.js";
import { findById } from "../modules/auth/auth.repository.js";

const ABSOLUTE_TIMEOUT = 8 * 60 * 60 * 1000;

export async function authenticate(req: Request, res: Response, next: NextFunction) {
  const { userId, authenticatedAt } = req.session;

  if (!userId || !authenticatedAt) {
    throw new AppError(401, "Authentication required");
  }

  if (Date.now() - authenticatedAt >= ABSOLUTE_TIMEOUT) {
    await new Promise<void>((resolve, reject) => {
      req.session.destroy((error) => {
        if (error) reject(error);
        else resolve();
      });
    });

    throw new AppError(401, "Session expired");
  }

  const user = await findById(userId);

  if (!user) {
    throw new AppError(401, "Invalid session");
  }

  res.locals.user = user;

  next();
}
