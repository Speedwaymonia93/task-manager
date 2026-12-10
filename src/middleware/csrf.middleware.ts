import { timingSafeEqual } from "node:crypto";
import type { NextFunction, Request, Response } from "express";

import { AppError } from "../errors/AppError.js";

const safeMethods = new Set(["GET", "HEAD", "OPTIONS"]);

export function verifyOrigin(req: Request, _res: Response, next: NextFunction) {
  if (safeMethods.has(req.method)) {
    return next();
  }

  const origin = req.get("Origin");

  if (!origin || origin !== process.env.APP_ORIGIN) {
    throw new AppError(403, "Untrusted request origin");
  }

  next();
}

export function verifyCsrf(req: Request, _res: Response, next: NextFunction) {
  if (safeMethods.has(req.method)) {
    return next();
  }

  const expected = req.session.csrfToken;
  const received = req.get("X-CSRF-Token");

  if (!expected || !received) {
    throw new AppError(403, "Invalid CSRF token");
  }

  const expectedBytes = Buffer.from(expected);
  const receivedBytes = Buffer.from(received);

  if (
    expectedBytes.length !== receivedBytes.length ||
    !timingSafeEqual(expectedBytes, receivedBytes)
  ) {
    throw new AppError(403, "Invalid CSRF token");
  }

  next();
}