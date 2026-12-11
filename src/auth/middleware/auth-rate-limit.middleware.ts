import type { RequestHandler } from "express";
import { HTTP_STATUSES } from "../../core/types/http-statuses.js";
import { authAttemptsCollection } from "../../db/collections.js";

const MAX_ATTEMPTS = 5;
const WINDOW_MS = 10_000;

export const authRateLimitMiddleware: RequestHandler = async (req, res, next) => {
  const ip = req.ip ?? req.socket.remoteAddress ?? "unknown";
  const route: string = req.route.path;
  const date = new Date();
  const windowStart = new Date(date.getTime() - WINDOW_MS);
  await authAttemptsCollection.insertOne({ ip, route, date });
  const count = await authAttemptsCollection.countDocuments(
    { ip, route, date: { $gte: windowStart } },
    { limit: MAX_ATTEMPTS + 1 },
  );

  if (count > MAX_ATTEMPTS) {
    res.sendStatus(HTTP_STATUSES.TOO_MANY_REQUESTS);
    return;
  }
  next();
};
