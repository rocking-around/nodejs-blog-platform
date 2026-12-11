import type { Request, Response } from "express";
import { HTTP_STATUSES } from "../../../core/types/http-statuses.js";
import { authService } from "../../application/auth.service.js";
import type { LoginInputDto } from "../../dto/login.input.dto.js";
import type { LoginSuccessViewModel } from "../../types/login-success-view-model.js";
import { setRefreshToken } from "../refresh-token-cookie.js";

export const loginHandler = async (
  req: Request<{}, LoginSuccessViewModel | void, LoginInputDto>,
  res: Response<LoginSuccessViewModel | void>,
): Promise<Response<LoginSuccessViewModel | void>> => {
  const tokens = await authService.login(req.body, {
    ip: req.ip ?? req.socket.remoteAddress ?? "unknown",
    title: req.get("user-agent")?.trim() || "Unknown device",
  });

  if (!tokens) {
    return res.sendStatus(HTTP_STATUSES.UNAUTHORIZED);
  }

  setRefreshToken(res, tokens.refreshToken);
  return res.status(HTTP_STATUSES.OK).json({ accessToken: tokens.accessToken });
};
