// Literal unions restrict status and priority in TypeScript. PostgreSQL enforces its own CHECK constraints.
export type TaskStatus =
  | "TODO"
  | "IN_PROGRESS"
  | "DONE";

export type TaskPriority =
  | "LOW"
  | "MEDIUM"
  | "HIGH";

// Shape of a task row. UUID values are represented as strings in Node.
export interface Task {
  id: string;
  project_id: string;
  // An unassigned task still has this field, with a value of null.
  assignee_id: string | null;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  // The PostgreSQL driver parses these timestamp columns into JavaScript Date objects.
  created_at: Date;
  updated_at: Date;
  version: number;
}

// Shape the service accepts when creating a task. PostgreSQL supplies the ID, initial status, and timestamps.
export interface CreateTaskInput {
  project_id: string;
  title: string;
  // The question mark means the caller may omit the field. The repository handles omitted values.
  description?: string;
  priority?: TaskPriority;
}

export interface UpdateTaskInput {
  title?: string;
  description?: string | null;
  status?: TaskStatus;
  priority?: TaskPriority;
}

export interface UpdateTaskRequest extends UpdateTaskInput {
  expectedVersion: number;
}