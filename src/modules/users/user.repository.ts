// Keep Prisma queries and database result handling here so the service can work with users directly.
import { prisma } from "../../config/prisma.js";

import type { User, CreateUserInput, UpdateUserInput } from "./user.types.js";

interface UserFilters {
  search?: string;
  page: number;
  limit: number;
}

const publicUserFields = {
  id: true,
  email: true,
  name: true,
  created_at: true,
} as const;

export async function findAll(filters: UserFilters): Promise<User[]> {
  const { search, page, limit } = filters;

  return prisma.users.findMany({
    select: publicUserFields,
    where:
      search === undefined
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
  return prisma.users.findUnique({ where: { id }, select: publicUserFields });
}

export async function create(input: CreateUserInput): Promise<User> {
  // PostgreSQL supplies id and created_at.
  return prisma.users.create({ data: input, select: publicUserFields });
}

export async function remove(id: string): Promise<boolean> {
  const { count } = await prisma.users.deleteMany({ where: { id } });

  // The service turns false into a 404.
  return count > 0;
}

export async function update(id: string, input: UpdateUserInput): Promise<User | null> {
  const [user] = await prisma.users.updateManyAndReturn({
    where: { id },
    data: input,
    select: publicUserFields,
  });

  // A PATCH changes only the fields supplied in input.
  return user ?? null;
}
