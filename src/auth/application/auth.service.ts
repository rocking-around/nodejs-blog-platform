import { randomUUID } from "node:crypto";
import { usersRepository } from "../../users/repositories/users.repository.js";
import type { LoginInputDto } from "../dto/login.input.dto.js";
import { refreshSessionsRepository } from "../repositories/refresh-sessions.repository.js";
import { passwordService } from "./password.service.js";
import { jwtService } from "./jwt.service.js";
import type { RefreshSession } from "../types/refresh-session.js";

const issueRefresh = (userId: string, deviceId: string, lastActiveAt: Date) => {
  const { token, expiresAt } = jwtService.createRefreshToken(userId, deviceId, lastActiveAt);
  return {
    refreshToken: token,
    sessionUpdate: { tokenHash: jwtService.hashRefreshToken(token), lastActiveAt, expiresAt },
  };
};

export const authService = {
  async login(input: LoginInputDto, device: Pick<RefreshSession, "ip" | "title">) {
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
    const deviceId = randomUUID();
    const { refreshToken, sessionUpdate } = issueRefresh(userId, deviceId, new Date());
    await refreshSessionsRepository.create({ userId, deviceId, ...device, ...sessionUpdate });
    return { accessToken: jwtService.createAccessToken(userId), refreshToken };
  },

  async refresh(session: RefreshSession) {
    const { userId, deviceId } = session;
    const lastActiveAt = new Date(Math.max(Date.now(), session.lastActiveAt.getTime() + 1));
    const { refreshToken, sessionUpdate } = issueRefresh(userId, deviceId, lastActiveAt);
    if (!(await refreshSessionsRepository.rotate(session, sessionUpdate))) {
      return null;
    }

    return { accessToken: jwtService.createAccessToken(userId), refreshToken };
  },

  logout(session: RefreshSession): Promise<boolean> {
    return refreshSessionsRepository.revoke(session);
  },
};
