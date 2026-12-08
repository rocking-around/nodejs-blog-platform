import type { Request, Response } from "express";
import { HTTP_STATUSES } from "../../../core/types/http-statuses.js";
import { authService } from "../../application/auth.service.js";
import { clearRefreshToken, readRefreshToken } from "../refresh-token-cookie.js";

export const logoutHandler = async (req: Request, res: Response) => {
  const token = readRefreshToken(req);
  if (!token || !(await authService.logout(token))) {
    return res.sendStatus(HTTP_STATUSES.UNAUTHORIZED);
  }

  clearRefreshToken(res);
  return res.sendStatus(HTTP_STATUSES.NO_CONTENT);
};
