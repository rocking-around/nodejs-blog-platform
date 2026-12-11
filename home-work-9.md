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

The session records Express's default `req.ip`. Behind a reverse proxy, this
is the address of the proxy's connection to Express.
