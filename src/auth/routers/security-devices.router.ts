import { Router, type Response } from "express";
import { HTTP_STATUSES } from "../../core/types/http-statuses.js";
import { securityDevicesService } from "../application/security-devices.service.js";
import {
  refreshSessionMiddleware,
  type RefreshSessionLocals,
} from "../middleware/refresh-session.middleware.js";
import { refreshSessionsQueryRepository } from "../repositories/refresh-sessions.query-repository.js";
import { clearRefreshToken } from "./refresh-token-cookie.js";

export const securityDevicesRouter: Router = Router();
securityDevicesRouter.use(refreshSessionMiddleware);

securityDevicesRouter.get("/", async (_req, res: Response<unknown, RefreshSessionLocals>) => {
  const devices = await refreshSessionsQueryRepository.listDevices(res.locals.refreshSession.userId);
  return res.json(devices);
});

securityDevicesRouter.delete("/", async (_req, res: Response<unknown, RefreshSessionLocals>) => {
  await securityDevicesService.deleteOthers(res.locals.refreshSession);
  return res.sendStatus(HTTP_STATUSES.NO_CONTENT);
});

securityDevicesRouter.delete("/:deviceId", async (req, res: Response<unknown, RefreshSessionLocals>) => {
  const current = res.locals.refreshSession;
  const result = await securityDevicesService.deleteDevice(current.userId, req.params.deviceId);
  if (result === "forbidden") return res.sendStatus(HTTP_STATUSES.FORBIDDEN);
  if (result === "notFound") return res.sendStatus(HTTP_STATUSES.NOT_FOUND);
  if (current.deviceId === req.params.deviceId) clearRefreshToken(res);
  return res.sendStatus(HTTP_STATUSES.NO_CONTENT);
});
