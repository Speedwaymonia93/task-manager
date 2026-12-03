// The service coordinates task operations. The repository owns the SQL.
import * as repository from "./task.repository.js";
import { AppError } from "../../errors/AppError.js";

// Import the input shape for type checking. This import is removed from the emitted JavaScript.
import type {
  CreateTaskInput,
  UpdateTaskRequest,
} from "./task.types.js";

// Return the task list in the order chosen by the repository.
export async function getTasks(
  filters: Parameters<typeof repository.findAll>[0],
) {
  return repository.findAll(filters);
}

export async function getTask(id: string) {
  // Wait for the database result before deciding whether the requested task exists.
  const task = await repository.findById(id);

  // Translate a missing row into a 404 that an HTTP handler can return to the client.
  if (!task) {
    throw new AppError(404, "Task not found");
  }

  return task;
}

export async function createTask(
  input: CreateTaskInput,
) {
  // Pass task data to the repository and return the inserted task.
  return repository.create(input);
}

export async function deleteTask(id: string) {
  // A successful DELETE can affect zero rows. The repository reports whether it removed a task.
  const deleted = await repository.remove(id);

  if (!deleted) {
    throw new AppError(404, "Task not found");
  }
}

export async function updateTask(id: string, input: UpdateTaskRequest) {
  const { expectedVersion, ...changes } = input;
  const task = await repository.update(id, changes, expectedVersion);

  if (task) {
    return task;
  }

  await getTask(id); // Throws 404 if the task is missing.
  throw new AppError(409, "Task was updated. Reload it and try again.");
}