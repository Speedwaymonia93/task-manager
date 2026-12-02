// Reserved for runtime validation of incoming task data. TypeScript types alone cannot validate a request.
import { z } from "zod";

export const taskIdSchema = z.string().uuid();

export const createTaskSchema = z.object({
  project_id: z.string().uuid(),

  title: z.string()
    .trim()
    .min(1)
    .max(200),

  description: z.string()
    .max(5000)
    .optional(),

  priority: z.enum([
    "LOW",
    "MEDIUM",
    "HIGH",
  ]).optional(),
}).strict();

export const updateTaskSchema = z.object({
  title: z.string().trim().min(1).max(200).optional(),

  description: z.string().max(5000).nullable().optional(),

  status: z.enum([
    "TODO",
    "IN_PROGRESS",
    "DONE",
  ]).optional(),

  priority: z.enum([
    "LOW",
    "MEDIUM",
    "HIGH",
  ]).optional(),
}).strict().refine(
  data => Object.keys(data).length > 0,
  { message: "At least one field is required" },
);

export const taskQuerySchema = z.object({
  status: z.enum([
    "TODO",
    "IN_PROGRESS",
    "DONE",
  ]).optional(),

  priority: z.enum([
    "LOW",
    "MEDIUM",
    "HIGH",
  ]).optional(),

  search: z.string().max(200).optional(),

  page: z.coerce.number()
    .int()
    .min(1)
    .default(1),

  limit: z.coerce.number()
    .int()
    .min(1)
    .max(100)
    .default(10),
});