import { createHash, randomUUID } from "node:crypto";
import type { FieldError } from "../../core/types/FieldError.js";
import { usersService } from "../../users/application/users.service.js";
import type { UserInputDto } from "../../users/dto/user.input.dto.js";
import { usersRepository } from "../../users/repositories/users.repository.js";
import { registrationMailer } from "./registration-mailer.js";

type RegistrationResult = "ok" | "mailUnavailable" | FieldError;

const hashCode = (code: string) =>
  createHash("sha256").update(code).digest("hex");

const newConfirmation = () => {
  const code = randomUUID();
  return {
    code,
    confirmation: {
      codeHash: hashCode(code),
      expiresAt: new Date(Date.now() + 60 * 60 * 1000),
    },
  };
};

const sendConfirmation = async (
  email: string,
  code: string,
): Promise<RegistrationResult> => {
  try {
    await registrationMailer.send(email, code);
    return "ok";
  } catch {
    console.error("Could not send registration confirmation email");
    return "mailUnavailable";
  }
};

export const registrationService = {
  async register(input: UserInputDto): Promise<RegistrationResult> {
    const { code, confirmation } = newConfirmation();
    const result = await usersService.create(input, confirmation);
    if (result.status === "error") {
      return result.error;
    }
    return sendConfirmation(input.email, code);
  },

  async confirm(code: string): Promise<RegistrationResult> {
    return (await usersRepository.confirmEmail(hashCode(code)))
      ? "ok"
      : { field: "code", message: "Confirmation code is invalid, expired or already used" };
  },

  async resend(email: string): Promise<RegistrationResult> {
    const user = await usersRepository.findByEmail(email);
    if (!user?.pendingEmailConfirmation) {
      return { field: "email", message: "Email does not belong to an unconfirmed account" };
    }

    const { code, confirmation } = newConfirmation();
    const updated = await usersRepository.replaceEmailConfirmation(
      user._id,
      user.pendingEmailConfirmation.codeHash,
      confirmation,
    );
    if (!updated) {
      return { field: "email", message: "Confirmation state changed. Retry if still unconfirmed" };
    }
    return sendConfirmation(user.email, code);
  },
};
