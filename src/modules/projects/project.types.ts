// The PostgreSQL driver returns UUIDs as strings and timestamps as Date objects.
export interface Project {
  id: string;
  owner_id: string;
  name: string;
  created_at: Date;
}

// The database supplies id and created_at.
export interface CreateProjectInput {
  owner_id: string;
  name: string;
}

export type UpdateProjectInput = Partial<Pick<CreateProjectInput, "name">>;