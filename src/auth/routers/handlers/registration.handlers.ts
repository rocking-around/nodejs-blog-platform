import type { Request, Response } from "express";
import { HTTP_STATUSES } from "../../../core/types/http-statuses.js";
import type { UserInputDto } from "../../../users/dto/user.input.dto.js";
import { registrationService } from "../../application/registration.service.js";

const sendResult = (
  res: Response,
  result: Awaited<ReturnType<typeof registrationService.register>>,
) => {
  if (result === "ok") {
    return res.sendStatus(HTTP_STATUSES.NO_CONTENT);
  }
  if (result === "mailUnavailable") {
    return res.sendStatus(HTTP_STATUSES.SERVICE_UNAVAILABLE);
  }
  return res.status(HTTP_STATUSES.BAD_REQUEST).json({ errorsMessages: [result] });
};

export const registrationHandler = async (
  req: Request<{}, unknown, UserInputDto>,
  res: Response,
) => sendResult(res, await registrationService.register(req.body));

export const confirmRegistrationHandler = async (
  req: Request<{}, unknown, { code: string }>,
  res: Response,
) => sendResult(res, await registrationService.confirm(req.body.code));

export const resendRegistrationEmailHandler = async (
  req: Request<{}, unknown, { email: string }>,
  res: Response,
) => sendResult(res, await registrationService.resend(req.body.email));
