# Homework 9

## Device sessions

Each login creates a MongoDB session with a UUID `deviceId`, the request IP,
and a device title from `User-Agent`. The ID is carried in the signed JWT
inside the existing `refreshToken` cookie. The database stores the hash of
the current refresh token, its issue time, and its expiration time.

- `GET /api/security/devices` lists the active sessions for the authenticated
  user with `ip`, `title`, `lastActiveDate`, and `deviceId`.
- `DELETE /api/security/devices` terminates all sessions except the current
  one and returns `204`.
- `DELETE /api/security/devices/:deviceId` returns `204` for a session
  owned by the caller, `403` for another user's active session, and `404`
  when the specified session is missing or expired.

These routes use the refresh cookie and return `401` when the current session
cannot be authenticated. Refresh atomically updates the existing session
without changing its device ID. Logout deletes the session and clears the
cookie. An issued access token keeps its original expiration time.

The session records Express's `req.ip`. For the VPS, publish only the Caddy
ports and remove the app's `ports` mapping from the server Compose file. Then
set `TRUST_PROXY=1` in the server environment. Express trusts one proxy hop,
so Caddy can forward the client IP without a fixed container address.
Local Compose binds the app port to loopback and keeps proxy trust disabled.

## IP-based auth rate limit

The login, registration, registration confirmation, and registration email
resending routes each allow five requests from one IP in a rolling ten-second
window. The sixth receives `429`. Attempts are counted before validation.

The middleware records each attempt in MongoDB and counts recent attempts
for the same IP and route. A TTL index removes old attempts, and the testing
endpoint clears the collection on reset.
