import type { Request, Response } from "express";
import { HTTP_STATUSES } from "../../../core/types/http-statuses.js";
import { authService } from "../../application/auth.service.js";
import type { RefreshSessionLocals } from "../../middleware/refresh-session.middleware.js";
import { clearRefreshToken } from "../refresh-token-cookie.js";

export const logoutHandler = async (
  _req: Request,
  res: Response<unknown, RefreshSessionLocals>,
) => {
  if (!(await authService.logout(res.locals.refreshSession))) {
    return res.sendStatus(HTTP_STATUSES.UNAUTHORIZED);
  }

  clearRefreshToken(res);
  return res.sendStatus(HTTP_STATUSES.NO_CONTENT);
};
