import rateLimit from "express-rate-limit";

const windowMs = 15 * 60 * 1000;

export const loginLimiter = rateLimit({
  windowMs,
  limit: 10,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: {
    error: "Too many login attempts. Try again later.",
  },
});

export const registerLimiter = rateLimit({
  windowMs,
  limit: 5,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: {
    error: "Too many registration attempts. Try again later.",
  },
});