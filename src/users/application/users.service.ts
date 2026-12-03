import { MongoServerError } from "mongodb";
import { passwordService } from "../../auth/application/password.service.js";
import type { FieldError } from "../../core/types/FieldError.js";
import type { UserInputDto } from "../dto/user.input.dto.js";
import { usersRepository } from "../repositories/users.repository.js";
import type { PendingEmailConfirmation, User } from "../types/user.js";

export type CreateUserResult =
  | { status: "success"; userId: string }
  | { status: "error"; error: FieldError };

export const usersService = {
  async create(
    input: UserInputDto,
    pendingEmailConfirmation?: PendingEmailConfirmation,
  ): Promise<CreateUserResult> {
    const userWithLogin = await usersRepository.findByLogin(input.login);

    if (userWithLogin) {
      return {
        status: "error",
        error: { field: "login", message: "login should be unique" },
      };
    }

    const userWithEmail = await usersRepository.findByEmail(input.email);

    if (userWithEmail) {
      return {
        status: "error",
        error: { field: "email", message: "email should be unique" },
      };
    }

    const user: User = {
      login: input.login,
      email: input.email,
      passwordHash: await passwordService.generateHash(input.password),
      createdAt: new Date().toISOString(),
      ...(pendingEmailConfirmation && { pendingEmailConfirmation }),
    };

    try {
      return { status: "success", userId: await usersRepository.create(user) };
    } catch (error) {
      if (error instanceof MongoServerError && error.code === 11000) {
        const field = error.keyPattern?.login ? "login" : "email";
        return {
          status: "error",
          error: { field, message: `${field} should be unique` },
        };
      }
      throw error;
    }
  },

  async delete(id: string): Promise<boolean> {
    return usersRepository.delete(id);
  },
};
