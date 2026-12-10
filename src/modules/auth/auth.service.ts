import * as repository from "./auth.repository.js";
import { hashPassword } from "../../utils/password.js";
import type { RegisterInput } from "./auth.types.js";
import { verifyPassword } from "../../utils/password.js";
import { AppError } from "../../errors/AppError.js";
import type { LoginInput } from "./auth.types.js";

const dummyHash = await hashPassword("dummy-password-not-used-by-any-account");

export async function login(input: LoginInput) {
  const user = await repository.findByEmail(input.email);

  const passwordHash = user?.password_hash ?? dummyHash;

  const isValid = await verifyPassword(passwordHash, input.password);

  if (!user || !user.password_hash || !isValid) {
    throw new AppError(401, "Invalid email or password");
  }

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

export async function register(input: RegisterInput) {
  const passwordHash = await hashPassword(input.password);

  return repository.createUser(input.name, input.email, passwordHash);
}
