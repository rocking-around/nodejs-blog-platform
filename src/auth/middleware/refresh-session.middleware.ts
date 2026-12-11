import type { NextFunction, Request, Response } from "express";
import { HTTP_STATUSES } from "../../core/types/http-statuses.js";
import { usersRepository } from "../../users/repositories/users.repository.js";
import { jwtService } from "../application/jwt.service.js";
import { refreshSessionsRepository } from "../repositories/refresh-sessions.repository.js";
import { readRefreshToken } from "../routers/refresh-token-cookie.js";
import type { RefreshSession } from "../types/refresh-session.js";

export type RefreshSessionLocals = { refreshSession: RefreshSession };

export const refreshSessionMiddleware = async (
  req: Request,
  res: Response<unknown, RefreshSessionLocals>,
  next: NextFunction,
) => {
  const token = readRefreshToken(req);
  const identity = token && jwtService.getRefreshIdentity(token);
  if (!token || !identity) return res.sendStatus(HTTP_STATUSES.UNAUTHORIZED);

  const session = await refreshSessionsRepository.findCurrent({
    ...identity,
    tokenHash: jwtService.hashRefreshToken(token),
  });
  if (!session || !(await usersRepository.findById(session.userId))) {
    return res.sendStatus(HTTP_STATUSES.UNAUTHORIZED);
  }

  res.locals.refreshSession = session;
  return next();
};
