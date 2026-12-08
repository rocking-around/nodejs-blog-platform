import { randomUUID } from "node:crypto";
import jsonwebtoken, { type JwtPayload } from "jsonwebtoken";
import { env } from "../../core/config/env.js";

const { sign, verify } = jsonwebtoken;

export const REFRESH_TOKEN_TTL_SECONDS = 20;
type TokenType = "access" | "refresh";

const readUserId = (payload: string | JwtPayload, type: TokenType): string | null =>
  typeof payload !== "string" &&
  payload.type === type &&
  typeof payload.userId === "string" &&
  typeof payload.exp === "number"
    ? payload.userId
    : null;

const createToken = (userId: string, type: TokenType, expiresIn: number): string =>
  sign({ userId, type }, env.jwtSecret, {
    algorithm: "HS256",
    expiresIn,
    jwtid: randomUUID(),
  });

const verifyToken = (token: string, type: TokenType): string | null => {
  try {
    const payload = verify(token, env.jwtSecret, { algorithms: ["HS256"] });
    return readUserId(payload, type);
  } catch {
    return null;
  }
};

export const jwtService = {
  createAccessToken: (userId: string) => createToken(userId, "access", 10),
  createRefreshToken: (userId: string) =>
    createToken(userId, "refresh", REFRESH_TOKEN_TTL_SECONDS),
  getUserId: (token: string) => verifyToken(token, "access"),
  getRefreshUserId: (token: string) => verifyToken(token, "refresh"),
};
