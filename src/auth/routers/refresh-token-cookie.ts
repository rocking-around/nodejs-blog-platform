import type { CookieOptions, Request, Response } from "express";
import { REFRESH_TOKEN_TTL_SECONDS } from "../application/jwt.service.js";

const name = "refreshToken";
const options: CookieOptions = {
  httpOnly: true,
  secure: true,
  sameSite: "lax",
  path: "/",
};

export const readRefreshToken = (req: Request): string | undefined =>
  req.headers.cookie
    ?.split(";")
    .map((cookie) => cookie.trim())
    .find((cookie) => cookie.startsWith(`${name}=`))
    ?.slice(name.length + 1);

export const setRefreshToken = (res: Response, token: string): void => {
  res.cookie(name, token, { ...options, maxAge: REFRESH_TOKEN_TTL_SECONDS * 1000 });
};

export const clearRefreshToken = (res: Response): void => {
  res.clearCookie(name, options);
};
