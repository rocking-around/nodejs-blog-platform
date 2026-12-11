import { createHash, randomUUID } from "node:crypto";
import jsonwebtoken, { type JwtPayload } from "jsonwebtoken";
import { env } from "../../core/config/env.js";

const { sign, verify } = jsonwebtoken;

export const REFRESH_TOKEN_TTL_SECONDS = 20;
type TokenType = "access" | "refresh";
type TokenClaims = JwtPayload & { userId: string; exp: number };

const isToken = (payload: string | JwtPayload, type: TokenType): payload is TokenClaims =>
  typeof payload !== "string" &&
  payload.type === type &&
  typeof payload.userId === "string" &&
  typeof payload.exp === "number";

const createToken = (userId: string, type: TokenType, expiresIn: number): string =>
  sign({ userId, type }, env.jwtSecret, {
    algorithm: "HS256",
    expiresIn,
    jwtid: randomUUID(),
  });

const verifyToken = (token: string, type: TokenType): TokenClaims | null => {
  try {
    const payload = verify(token, env.jwtSecret, { algorithms: ["HS256"] });
    return isToken(payload, type) ? payload : null;
  } catch {
    return null;
  }
};

export const jwtService = {
  createAccessToken: (userId: string) => createToken(userId, "access", 10),
  createRefreshToken(userId: string, deviceId: string, issuedAt: Date) {
    const iat = Math.floor(issuedAt.getTime() / 1000);
    const exp = iat + REFRESH_TOKEN_TTL_SECONDS;
    const token = sign({ userId, deviceId, type: "refresh", iat, exp }, env.jwtSecret, {
      algorithm: "HS256",
      jwtid: randomUUID(),
    });
    return { token, expiresAt: new Date(exp * 1000) };
  },
  hashRefreshToken: (token: string) =>
    createHash("sha256").update(token).digest("hex"),
  getUserId: (token: string) => verifyToken(token, "access")?.userId ?? null,
  getRefreshIdentity(token: string) {
    const claims = verifyToken(token, "refresh");
    if (!claims || typeof claims.deviceId !== "string") return null;
    return { userId: claims.userId, deviceId: claims.deviceId };
  },
};
