// Reserved for reading HTTP requests, calling the task service, and sending responses.
import type { Request, Response } from "express";

import * as service from "./project.service.js";

import {
  createProjectSchema,
  projectIdSchema,
  updateProjectSchema,
  projectQuerySchema,
} from "./project.schema.js";

export async function getProjects(req: Request, res: Response) {
  const filters = projectQuerySchema.parse(req.query);
  const projects = await service.getProjects(filters, res.locals.user.id);

  res.status(200).json(projects);
}

export async function getProject(req: Request, res: Response) {
  const id = projectIdSchema.parse(req.params.id);

  const project = await service.getProject(id, res.locals.user.id);

  res.status(200).json(project);
}

export async function getProjectWithTasks(req: Request, res: Response) {
  const id = projectIdSchema.parse(req.params.id);
  const tasks = await service.getProjectTasks(id, res.locals.user.id);

  res.status(200).json(tasks);
}

export async function getProjectWithStatistics(req: Request, res: Response) {
  const id = projectIdSchema.parse(req.params.id);
  const statistics = await service.getProjectStatistics(id, res.locals.user.id);

  res.status(200).json(statistics);
}

export async function createProject(req: Request, res: Response) {
  const input = createProjectSchema.parse(req.body);

  const project = await service.createProject({
    name: input.name,
    owner_id: res.locals.user.id,
  });

  res.location(`/api/v1/projects/${project.id}`).status(201).json(project);
}

export async function deleteProject(req: Request, res: Response) {
  const id = projectIdSchema.parse(req.params.id);

  await service.deleteProject(id, res.locals.user.id);

  res.status(204).send();
}

export async function updateProject(req: Request, res: Response) {
  const id = projectIdSchema.parse(req.params.id);

  const input = updateProjectSchema.parse(req.body);

  const project = await service.updateProject(id, input, res.locals.user.id);

  res.status(200).json(project);
}
