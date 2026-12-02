// Reserved for runtime validation of incoming task data. TypeScript types alone cannot validate a request.
import { z } from "zod";

export const projectIdSchema = z.string().uuid();

export const createProjectSchema = z.object({
  owner_id: z.string().uuid(),
  name: z.string().trim().min(1).max(200),
}).strict();

export const updateProjectSchema = createProjectSchema.partial().refine(
  data => Object.keys(data).length > 0,
  { message: "At least one field is required" },
);

export const projectQuerySchema = z.object({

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