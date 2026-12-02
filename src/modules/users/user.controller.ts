// Read HTTP requests, call the user service, and send responses.
import type {
  Request,
  Response,
} from "express";

import * as service from "./user.service.js";

import {
  createUserSchema,
  userIdSchema,
  updateUserSchema,
  userQuerySchema,
} from "./user.schema.js";

export async function getUsers(req: Request, res: Response) {
  const filters = userQuerySchema.parse(req.query);
  const users = await service.getUsers(filters);

  res.status(200).json(users);
}

export async function getUser(
  req: Request,
  res: Response,
) {
  const id = userIdSchema.parse(req.params.id);

  const user = await service.getUser(id);

  res.status(200).json(user);
}

export async function createUser(
  req: Request,
  res: Response,
) {
  const input = createUserSchema.parse(req.body);

  const user = await service.createUser(input);

  res
    .location(`/api/v1/users/${user.id}`)
    .status(201)
    .json(user);
}

export async function deleteUser(
  req: Request,
  res: Response,
) {
  const id = userIdSchema.parse(req.params.id);

  await service.deleteUser(id);

  res.status(204).send();
}

export async function updateUser(
  req: Request,
  res: Response,
) {
  const id = userIdSchema.parse(req.params.id);

  const input = updateUserSchema.parse(req.body);

  const user = await service.updateUser(id, input);

  res.status(200).json(user);
}
