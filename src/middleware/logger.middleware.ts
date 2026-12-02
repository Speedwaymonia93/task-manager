// Reserved for recording incoming requests and their outcomes.
import type {
  Request,
  Response,
  NextFunction,
} from "express";

export function logger(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const start = performance.now();

  res.on("finish", () => {
    const duration = performance.now() - start;

    console.log(
      req.method,
      req.path,
      res.statusCode,
      `${duration.toFixed(2)}ms`,
    );
  });

  next();
}