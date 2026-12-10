// Keep Prisma queries and database result handling here so the service can work with tasks directly.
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

export async function findAll(filters: TaskFilters, ownerId: string): Promise<Task[]> {
  const rows = await prisma.tasks.findMany({
    where: {
      status: filters.status,
      priority: filters.priority,
      title:
        filters.search === undefined
          ? undefined
          : { contains: filters.search, mode: "insensitive" },
      projects: { is: { owner_id: ownerId } },
    },
    // The ID breaks ties when two tasks have the same timestamp.
    orderBy: [{ created_at: "desc" }, { id: "desc" }],
    skip: (filters.page - 1) * filters.limit,
    take: filters.limit,
  });

  return rows.map(toTask);
}

export async function findById(id: string, ownerId: string): Promise<Task | null> {
  const row = await prisma.tasks.findUnique({ where: { id, projects: { is: { owner_id: ownerId } } } });

  return row ? toTask(row) : null;
}

export async function findByProjectId(
  projectId: string,
  ownerId: string,
): Promise<Task[]> {
  const rows = await prisma.tasks.findMany({
    where: {
      project_id: projectId,
      projects: { is: { owner_id: ownerId } },
    },
    orderBy: [{ created_at: "desc" }, { id: "desc" }],
  });

  return rows.map(toTask);
}

export async function create(
  input: CreateTaskInput,
  ownerId: string,
): Promise<Task | null> {
  // If the project is missing or belongs to someone else, SELECT yields no row.
  const [row] = await prisma.$queryRaw<PrismaTask[]>`
    INSERT INTO tasks (project_id, title, description, priority)
    SELECT
      p.id,
      ${input.title}::text,
      ${input.description ?? null}::text,
      ${input.priority ?? "MEDIUM"}::text
    FROM projects AS p
    WHERE p.id = ${input.project_id}::uuid
      AND p.owner_id = ${ownerId}::uuid
    RETURNING *
  `;

  return row ? toTask(row) : null;
}

export async function remove(id: string, ownerId: string): Promise<boolean> {
  const { count } = await prisma.tasks.deleteMany({ where: { id, projects: { is: { owner_id: ownerId } } } });

  // The service uses false to return a 404 for a missing task.
  return count > 0;
}

export async function update(
  id: string,
  input: UpdateTaskInput,
  expectedVersion: number,
  ownerId: string,
): Promise<Task | null> {
  const [row] = await prisma.tasks.updateManyAndReturn({
    where: { id, version: expectedVersion, projects: { is: { owner_id: ownerId } } },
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
