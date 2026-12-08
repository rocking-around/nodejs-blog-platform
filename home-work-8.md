# Homework 8

- `POST /api/auth/login` returns `200` with `{ "accessToken": "..." }`
  and sets the `refreshToken` cookie.
- `POST /api/auth/refresh-token` accepts a refresh cookie and returns a new
  access token and refresh cookie. MongoDB atomically replaces the stored
  token hash so the old token cannot be used again.
- `POST /api/auth/logout` revokes the refresh token, clears the cookie, and
  returns `204`. Missing, invalid, expired, and revoked refresh tokens
  return `401` on both refresh and logout.
- `GET /api/auth/me` continues to use the Bearer access token.

Access tokens last 10 seconds. Refresh tokens and their cookies last 20
seconds. The cookie uses `HttpOnly`, `Secure`, `SameSite=Lax`, and `Path=/`.
Use HTTPS for browser requests to a deployed server.

MongoDB stores refresh-token hashes and automatically removes expired sessions.
The API also checks expiration when the TTL cleanup has yet to run.
