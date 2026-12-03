// Keep SQL and database result handling here so the service can work with users directly.
import { pool } from "../../config/database.js";
import { prisma } from "../../config/prisma.js";

import type {
  User,
  CreateUserInput,
  UpdateUserInput,
} from "./user.types.js";

interface UserFilters {
  search?: string;
  page: number;
  limit: number;
}

export async function findAll(filters: UserFilters): Promise<User[]> {
  const { search, page, limit } = filters;

  return prisma.users.findMany({
    where: search === undefined
      ? undefined
      : {
          OR: [
            { name: { contains: search, mode: "insensitive" } },
            { email: { contains: search, mode: "insensitive" } },
          ],
        },
    // The ID breaks ties when users have the same creation timestamp.
    orderBy: [{ created_at: "desc" }, { id: "desc" }],
    skip: (page - 1) * limit,
    take: limit,
  });
}

export async function findById(id: string): Promise<User | null> {
  return prisma.users.findUnique({ where: { id } });
}

export async function create(input: CreateUserInput): Promise<User> {
  // PostgreSQL supplies id and created_at.
  return prisma.users.create({ data: input });
}

export async function remove(id: string): Promise<boolean> {
  const { count } = await prisma.users.deleteMany({ where: { id } });

  // The service turns false into a 404.
  return count > 0;
}

export async function update(
  id: string,
  input: UpdateUserInput,
): Promise<User | null> {
  const [user] = await prisma.users.updateManyAndReturn({
    where: { id },
    data: input,
  });

  // A PATCH changes only the fields supplied in input.
  return user ?? null;
}