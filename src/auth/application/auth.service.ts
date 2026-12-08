import { createHash } from "node:crypto";
import { usersRepository } from "../../users/repositories/users.repository.js";
import type { LoginInputDto } from "../dto/login.input.dto.js";
import { refreshSessionsRepository } from "../repositories/refresh-sessions.repository.js";
import { passwordService } from "./password.service.js";
import { jwtService, REFRESH_TOKEN_TTL_SECONDS } from "./jwt.service.js";

const hashToken = (token: string) =>
  createHash("sha256").update(token).digest("hex");

const createSession = (userId: string) => {
  const refreshToken = jwtService.createRefreshToken(userId);
  return {
    refreshToken,
    session: {
      userId,
      tokenHash: hashToken(refreshToken),
      expiresAt: new Date(Date.now() + REFRESH_TOKEN_TTL_SECONDS * 1000),
    },
  };
};

export const authService = {
  async login(input: LoginInputDto) {
    const user = await usersRepository.findByLoginOrEmail(input.loginOrEmail);

    if (!user || user.pendingEmailConfirmation) {
      return null;
    }

    const isPasswordValid = await passwordService.verify(
      input.password,
      user.passwordHash,
    );

    if (!isPasswordValid) return null;

    const userId = user._id.toString();
    const { refreshToken, session } = createSession(userId);
    await refreshSessionsRepository.create(session);
    return { accessToken: jwtService.createAccessToken(userId), refreshToken };
  },

  async refresh(token: string) {
    const userId = jwtService.getRefreshUserId(token);
    if (!userId || !(await usersRepository.findById(userId))) return null;

    const { refreshToken, session } = createSession(userId);
    if (!(await refreshSessionsRepository.rotate(hashToken(token), session))) {
      return null;
    }

    return { accessToken: jwtService.createAccessToken(userId), refreshToken };
  },

  async logout(token: string): Promise<boolean> {
    const userId = jwtService.getRefreshUserId(token);
    return userId ? refreshSessionsRepository.revoke(userId, hashToken(token)) : false;
  },
};
