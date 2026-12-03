// Reserved for translating errors into consistent HTTP responses.
import type { Request, Response, NextFunction } from "express";

import { ZodError } from "zod";
import { AppError } from "../errors/AppError.js";

export function errorHandler(error: unknown, _req: Request, res: Response, next: NextFunction) {
  if (res.headersSent) {
    next(error);
    return;
  }

  if (error instanceof ZodError) {
    res.status(400).json({
      error: "Validation failed",
      details: error.issues,
    });

    return;
  }

  if (error instanceof AppError) {
    res.status(error.statusCode).json({
      error: error.message,
    });

    return;
  }

  if (error instanceof SyntaxError && "status" in error && error.status === 400) {
    res.status(400).json({
      error: "Invalid JSON",
    });

    return;
  }

  if (typeof error === "object" && error !== null && "code" in error) {
    if (error.code === "23503") {
      res.status(409).json({
        error: "Referenced resource does not exist or is in use",
      });

      return;
    }

    if (typeof error === "object" && error !== null && "code" in error) {
      // Foreign-key violation, such as a project referring to a missing owner.
      if (error.code === "23503" || error.code === "P2003") {
        res.status(409).json({
          error: "Referenced resource does not exist or is in use",
        });
        return;
      }

      // Unique constraint violation, such as an email that already exists.
      if (error.code === "23505" || error.code === "P2002") {
        res.status(409).json({
          error: "Resource already exists",
        });
        return;
      }
    }
  }

  console.error(error);

  res.status(500).json({
    error: "Internal server error",
  });
}
