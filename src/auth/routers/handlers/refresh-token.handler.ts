import type { Request, Response } from "express";
import { HTTP_STATUSES } from "../../../core/types/http-statuses.js";
import { authService } from "../../application/auth.service.js";
import { readRefreshToken, setRefreshToken } from "../refresh-token-cookie.js";

export const refreshTokenHandler = async (req: Request, res: Response) => {
  const token = readRefreshToken(req);
  const tokens = token ? await authService.refresh(token) : null;
  if (!tokens) return res.sendStatus(HTTP_STATUSES.UNAUTHORIZED);

  setRefreshToken(res, tokens.refreshToken);
  return res.status(HTTP_STATUSES.OK).json({ accessToken: tokens.accessToken });
};
