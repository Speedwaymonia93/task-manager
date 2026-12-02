// Shape of a user row returned by PostgreSQL.
export interface User {
  id: string;
  email: string;
  name: string;
  created_at: Date;
}

// PostgreSQL generates id and created_at on insert.
export interface CreateUserInput {
  email: string;
  name: string;
}

export type UpdateUserInput = Partial<CreateUserInput>;
