import type { Request, Response } from "express";
import * as service from "./auth.service.js";
import { registerSchema } from "./auth.schema.js";
import { loginSchema } from "./auth.schema.js";
import { randomBytes } from "node:crypto";
import { sessionCookieName } from "../../config/session.js";


export async function login(req: Request, res: Response) {
  const input = loginSchema.parse(req.body);

  const user = await service.login(input);

  await new Promise<void>((resolve, reject) => {
    req.session.regenerate((error) => {
      if (error) reject(error);
      else resolve();
    });
  });

  req.session.userId = user.id;
  req.session.authenticatedAt = Date.now();
  req.session.csrfToken = randomBytes(32).toString("hex");

  await new Promise<void>((resolve, reject) => {
    req.session.save((error) => {
      if (error) reject(error);
      else resolve();
    });
  });

  res.setHeader("Cache-Control", "no-store");

  res.status(200).json({
    user,
    csrfToken: req.session.csrfToken,
  });
}

export async function register(req: Request, res: Response) {
  const input = registerSchema.parse(req.body);

  const user = await service.register(input);

  res.status(201).json(user);
}

export function me(req: Request, res: Response) {
  res.setHeader("Cache-Control", "no-store");

  res.status(200).json({
    user: res.locals.user,
    csrfToken: req.session.csrfToken,
  });
}

export async function logout(req: Request, res: Response) {
  // Wait for PostgreSQL to delete the session before responding.
  await new Promise<void>((resolve, reject) => {
    req.session.destroy((error) => {
      if (error) reject(error);
      else resolve();
    });
  });

  res.clearCookie(sessionCookieName, {
    path: "/",
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
  });

  res.status(204).send();
}