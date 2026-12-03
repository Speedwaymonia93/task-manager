// Validate user input at the HTTP boundary.
import { z } from "zod";

export const userIdSchema = z.string().uuid();

export const createUserSchema = z
  .object({
    email: z.string().trim().email(),
    name: z.string().trim().min(1),
  })
  .strict();

export const updateUserSchema = createUserSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, { message: "At least one field is required" });

export const userQuerySchema = z.object({
  search: z.string().max(200).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
});
