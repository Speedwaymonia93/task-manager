// The service coordinates project operations. The repository owns the SQL.
import * as repository from "./project.repository.js";
import { AppError } from "../../errors/AppError.js";
import * as taskRepository from "../tasks/task.repository.js";

// Import the input shape for type checking. This import is removed from the emitted JavaScript.
import type { CreateProjectInput, UpdateProjectInput } from "./project.types.js";


// Return the project list in the order chosen by the repository.
export async function getProjects(filters: Parameters<typeof repository.findAll>[0],  ownerId: string,) {
  return repository.findAll(filters, ownerId);
}

export async function getProject(id: string, ownerId: string) {
  // Wait for the database result before deciding whether the requested project exists.
  const project = await repository.findById(id, ownerId);

  // Translate a missing row into a 404 that an HTTP handler can return to the client.
  if (!project) {
    throw new AppError(404, "Project not found");
  }

  return project;
}

export async function getProjectTasks(id: string, ownerId: string) {
  // Reuse the existing 404 so an empty array means the project exists.
  await getProject(id, ownerId);
  return taskRepository.findByProjectId(id, ownerId);
}

export async function getProjectStatistics(id: string,  ownerId: string,) {
  await getProject(id, ownerId);
  return repository.getStatistics(id, ownerId);
}

export async function createProject(input: CreateProjectInput) {
  // Pass project data to the repository and return the inserted project.
  return repository.create(input);
}

export async function deleteProject(id: string,  ownerId: string) {
  // A successful DELETE can affect zero rows. The repository reports whether it removed a project.
  const deleted = await repository.remove(id, ownerId);

  if (!deleted) {
    throw new AppError(404, "Project not found");
  }
}

export async function updateProject(id: string, input: UpdateProjectInput, ownerId: string) {
  const project = await repository.update(id, input, ownerId);

  if (!project) {
    throw new AppError(404, "Project not found");
  }

  return project;
}
