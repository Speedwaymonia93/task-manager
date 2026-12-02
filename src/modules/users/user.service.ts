// The service coordinates user operations. The repository owns the SQL.
import * as repository from "./user.repository.js";
import { AppError } from "../../errors/AppError.js";

// Import the input shape for type checking. This import is removed from the emitted JavaScript.
import type {
  CreateUserInput,
  UpdateUserInput,
} from "./user.types.js";

// Return the user list in the order chosen by the repository.
export async function getUsers(
  filters: Parameters<typeof repository.findAll>[0],
) {
  return repository.findAll(filters);
}

export async function getUser(id: string) {
  // Wait for the database result before deciding whether the requested user exists.
  const user = await repository.findById(id);

  // Translate a missing row into a 404 that an HTTP handler can return to the client.
  if (!user) {
    throw new AppError(404, "User not found");
  }

  return user;
}

export async function createUser(
  input: CreateUserInput,
) {
  // Pass user data to the repository and return the inserted user.
  return repository.create(input);
}

export async function deleteUser(id: string) {
  // A successful DELETE can affect zero rows. The repository reports whether it removed a user.
  const deleted = await repository.remove(id);

  if (!deleted) {
    throw new AppError(404, "User not found");
  }
}

export async function updateUser(
  id: string,
  input: UpdateUserInput,
) {
  const user = await repository.update(id, input);

  if (!user) {
    throw new AppError(404, "User not found");
  }

  return user;
}
