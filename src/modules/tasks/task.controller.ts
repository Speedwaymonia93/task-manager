// Reserved for reading HTTP requests, calling the task service, and sending responses.
import type { Request, Response } from "express";

import * as service from "./task.service.js";

import {
  createTaskSchema,
  taskIdSchema,
  updateTaskSchema,
  taskQuerySchema,
} from "./task.schema.js";

export async function getTasks(req: Request, res: Response) {
  const filters = taskQuerySchema.parse(req.query);
  const tasks = await service.getTasks(filters, res.locals.user.id);

  res.status(200).json(tasks);
}

export async function getTask(req: Request, res: Response) {
  const id = taskIdSchema.parse(req.params.id);

  const task = await service.getTask(id, res.locals.user.id);

  res.status(200).json(task);
}

export async function createTask(req: Request, res: Response) {
  const input = createTaskSchema.parse(req.body);

  const task = await service.createTask(input,res.locals.user.id);

  res.location(`/api/v1/tasks/${task.id}`).status(201).json(task);
}

export async function deleteTask(req: Request, res: Response) {
  const id = taskIdSchema.parse(req.params.id);

  await service.deleteTask(id, res.locals.user.id);

  res.status(204).send();
}

export async function updateTask(req: Request, res: Response) {
  const id = taskIdSchema.parse(req.params.id);

  const input = updateTaskSchema.parse(req.body);

  const task = await service.updateTask(id, input, res.locals.user.id);

  res.status(200).json(task);
}
