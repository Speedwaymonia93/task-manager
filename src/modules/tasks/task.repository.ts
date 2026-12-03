// Keep SQL and database result handling here so the service can work with tasks directly.
import { pool } from "../../config/database.js";
import { prisma } from "../../config/prisma.js";
import type { tasks as PrismaTask } from "../../generated/prisma/client.js";

import type {
  Task,
  CreateTaskInput,
  UpdateTaskInput,
  TaskStatus,
  TaskPriority,
} from "./task.types.js";

// Return all task rows with the newest creation timestamps first. The query generic describes the expected row shape.
interface TaskFilters {
  status?: TaskStatus;
  priority?: TaskPriority;
  search?: string;
  page: number;
  limit: number;
}

function toTask(row: PrismaTask): Task {
  // Prisma reads these TEXT columns as strings.
  // PostgreSQL CHECK constraints enforce the allowed values.
  return {
    ...row,
    status: row.status as TaskStatus,
    priority: row.priority as TaskPriority,
  };
}

export async function findAll(filters: TaskFilters): Promise<Task[]> {
  const rows = await prisma.tasks.findMany({
    where: {
      status: filters.status,
      priority: filters.priority,
      title: filters.search === undefined
        ? undefined
        : { contains: filters.search, mode: "insensitive" },
    },
    // The ID breaks ties when two tasks have the same timestamp.
    orderBy: [{ created_at: "desc" }, { id: "desc" }],
    skip: (filters.page - 1) * filters.limit,
    take: filters.limit,
  });

  return rows.map(toTask);
}


export async function findById(id: string): Promise<Task | null> {
  const row = await prisma.tasks.findUnique({ where: { id } });

  return row ? toTask(row) : null;
}

export async function findByProjectId(projectId: string): Promise<Task[]> {
  const rows = await prisma.tasks.findMany({
    where: { project_id: projectId },
    orderBy: [{ created_at: "desc" }, { id: "desc" }],
  });

  return rows.map(toTask);
}


export async function create(input: CreateTaskInput): Promise<Task> {
  const row = await prisma.tasks.create({
    data: {
      project_id: input.project_id,
      title: input.title,
      description: input.description ?? null,
      priority: input.priority ?? "MEDIUM",
    },
  });

  return toTask(row);
}

export async function remove(id: string): Promise<boolean> {
  const { count } = await prisma.tasks.deleteMany({ where: { id } });

  // The service uses false to return a 404 for a missing task.
  return count > 0;
}

export async function update(
  id: string,
  input: UpdateTaskInput,
  expectedVersion: number,
): Promise<Task | null> {
  const [row] = await prisma.tasks.updateManyAndReturn({
    where: { id, version: expectedVersion },
    data: {
      title: input.title,
      status: input.status,
      priority: input.priority,
      description: input.description,
      version: { increment: 1 },
      updated_at: new Date(),
    },
  });

  return row ? toTask(row) : null;
}