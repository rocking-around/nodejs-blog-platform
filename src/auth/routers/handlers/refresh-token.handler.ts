import type { Request, Response } from "express";
import { HTTP_STATUSES } from "../../../core/types/http-statuses.js";
import { authService } from "../../application/auth.service.js";
import type { RefreshSessionLocals } from "../../middleware/refresh-session.middleware.js";
import { setRefreshToken } from "../refresh-token-cookie.js";

export const refreshTokenHandler = async (
  _req: Request,
  res: Response<unknown, RefreshSessionLocals>,
) => {
  const tokens = await authService.refresh(res.locals.refreshSession);
  if (!tokens) return res.sendStatus(HTTP_STATUSES.UNAUTHORIZED);

  setRefreshToken(res, tokens.refreshToken);
  return res.status(HTTP_STATUSES.OK).json({ accessToken: tokens.accessToken });
};
