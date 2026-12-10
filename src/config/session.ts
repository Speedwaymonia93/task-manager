import session from "express-session";
import connectPgSimple from "connect-pg-simple";
import { pool } from "./database.js";

const PgSessionStore = connectPgSimple(session);

const secret = process.env.SESSION_SECRET;

if (!secret || secret.length < 32) {
  throw new Error("A strong SESSION_SECRET is required");
}

const isProduction = process.env.NODE_ENV === "production";

export const sessionCookieName = isProduction ? "__Host-task.sid" : "task.sid";

export const sessionMiddleware = session({
  store: new PgSessionStore({
    pool,
    tableName: "session",
    createTableIfMissing: !isProduction,
  }),

  name: sessionCookieName,
  secret,
  resave: false,
  saveUninitialized: false,
  rolling: true,

  cookie: {
    httpOnly: true,
    secure: isProduction,
    sameSite: "lax",
    maxAge: 30 * 60 * 1000,
    path: "/",
  },
});
