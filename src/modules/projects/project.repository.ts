// Keep Prisma queries and database result handling here so the service can work with projects directly.
import { prisma } from "../../config/prisma.js";

import type { Project, CreateProjectInput, UpdateProjectInput } from "./project.types.js";

// Return all project rows with the newest creation timestamps first. The query generic describes the expected row shape.
interface ProjectFilters {
  search?: string;
  page: number;
  limit: number;
}

interface ProjectStatistics {
  total: number;
  todo: number;
  in_progress: number;
  done: number;
}
export async function findAll(filters: ProjectFilters, ownerId: string): Promise<Project[]> {
  return prisma.projects.findMany({
    where: {
      owner_id: ownerId,
      name:
        filters.search === undefined
          ? undefined
          : { contains: filters.search, mode: "insensitive" },

    },
    // The ID keeps the order consistent when timestamps match.
    orderBy: [{ created_at: "desc" }, { id: "desc" }],
    skip: (filters.page - 1) * filters.limit,
    take: filters.limit,
  });
}

export async function findById(id: string, ownerId: string): Promise<Project | null> {
  return prisma.projects.findUnique({ where: { id, owner_id: ownerId } });
}

export async function create(input: CreateProjectInput): Promise<Project> {
  return prisma.projects.create({ data: input });
}

export async function remove(id: string, ownerId: string): Promise<boolean> {
  const { count } = await prisma.projects.deleteMany({ where: { id, owner_id: ownerId } });

  // The service uses false to return 404 for a missing project.
  return count > 0;
}

export async function update(id: string, input: UpdateProjectInput, ownerId: string): Promise<Project | null> {
  const [project] = await prisma.projects.updateManyAndReturn({
    where: { id, owner_id: ownerId },
    data: input,

  });

  // The ID is unique, so the update returns at most one row.
  return project ?? null;
}

export async function getStatistics(projectId: string, ownerId: string): Promise<ProjectStatistics> {
  const groups = await prisma.tasks.groupBy({
    by: ["status"],
    where: { project_id: projectId, projects: { is: { owner_id: ownerId } }, },
    _count: { _all: true },
  });

  const counts = new Map(groups.map(({ status, _count }) => [status, _count._all]));

  // groupBy only returns statuses that have matching tasks.
  return {
    total: groups.reduce((sum, group) => sum + group._count._all, 0),
    todo: counts.get("TODO") ?? 0,
    in_progress: counts.get("IN_PROGRESS") ?? 0,
    done: counts.get("DONE") ?? 0,
  };
}

export async function createProjectWithTask(
  ownerId: string,
  projectName: string,
  taskTitle: string
) {
  // If the task insert fails, Prisma rolls back the project insert too.
  return prisma.$transaction(async (tx) => {
    const project = await tx.projects.create({
      data: { owner_id: ownerId, name: projectName },
    });

    const task = await tx.tasks.create({
      data: { project_id: project.id, title: taskTitle },
    });

    return { project, task };
  });
}
