import { pool } from "../../config/database.js";

import type { AuthUser, PublicUser } from "./auth.types.js";

export async function findByEmail(email: string): Promise<AuthUser | null> {
  const result = await pool.query<AuthUser>(
    `SELECT id, name, email, role, password_hash
     FROM users
     WHERE LOWER(email) = $1`,
    [email],
  );

  return result.rows[0] ?? null;
}

export async function findById(id: string): Promise<PublicUser | null> {
  const result = await pool.query<PublicUser>(
    `SELECT id, name, email, role
     FROM users
     WHERE id = $1`,
    [id],
  );

  return result.rows[0] ?? null;
}

export async function createUser(
  name: string,
  email: string,
  passwordHash: string,
): Promise<PublicUser> {
  const result = await pool.query<PublicUser>(
    `INSERT INTO users (
       name, email, password_hash, role
     )
     VALUES ($1, $2, $3, 'USER')
     RETURNING id, name, email, role`,
    [name, email, passwordHash],
  );

  return result.rows[0];
}
