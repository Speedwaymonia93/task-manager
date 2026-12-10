// The service coordinates task operations. The repository owns the SQL.
import * as repository from "./task.repository.js";
import { AppError } from "../../errors/AppError.js";

// Import the input shape for type checking. This import is removed from the emitted JavaScript.
import type { CreateTaskInput, UpdateTaskRequest } from "./task.types.js";

// Return the task list in the order chosen by the repository.
export async function getTasks(filters: Parameters<typeof repository.findAll>[0], ownerId: string) {
  return repository.findAll(filters, ownerId);
}

export async function getTask(id: string, ownerId: string) {
  // Wait for the database result before deciding whether the requested task exists.
  const task = await repository.findById(id, ownerId);

  // Translate a missing row into a 404 that an HTTP handler can return to the client.
  if (!task) {
    throw new AppError(404, "Task not found");
  }

  return task;
}

export async function createTask(input: CreateTaskInput, ownerId: string) {
  const task = await repository.create(input, ownerId);

  if (!task) {
    throw new AppError(404, "Project not found");
  }

  return task;
}

export async function deleteTask(id: string, ownerId: string) {
  // A successful DELETE can affect zero rows. The repository reports whether it removed a task.
  const deleted = await repository.remove(id, ownerId);

  if (!deleted) {
    throw new AppError(404, "Task not found");
  }
}

export async function updateTask(id: string, input: UpdateTaskRequest, ownerId: string) {
  const { expectedVersion, ...changes } = input;
  const task = await repository.update(id, changes, expectedVersion, ownerId);

  if (task) {
    return task;
  }

  await getTask(id, ownerId); // Throws 404 if the task is missing.
  throw new AppError(409, "Task was updated. Reload it and try again.");
}
