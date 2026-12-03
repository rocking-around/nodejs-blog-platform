# Homework 7

- `POST /api/auth/registration` accepts login, email and password. It returns
  `204` once the SMTP server accepts the confirmation email. Invalid input
  and duplicate logins or emails return `400`.
- `POST /api/auth/registration-confirmation` accepts `{ "code": "..." }` and
  returns `204` on activation. Invalid, expired and used codes return `400`.
- `POST /api/auth/registration-email-resending` accepts `{ "email": "..." }`.
  It replaces the existing code and returns `204` when SMTP accepts the
  message. Unknown and already confirmed addresses return `400`.

The HTML email contains a link with the `code` query parameter. Configure
`REGISTRATION_CONFIRMATION_URL` to point to a frontend page that reads this
parameter and submits it in the confirmation POST body. Configure `SMTP_URL`
and `MAIL_FROM` in the deployment environment. Use implicit TLS (SMTPS) or
STARTTLS in production.

Codes expire after one hour. MongoDB stores their hashes. Confirmation
atomically consumes an unexpired code. Until activation, login returns `401`.
Users created via the administrator's `POST /api/users` and existing accounts
can log in immediately. MongoDB creates unique login and email indexes on
startup. Resolve any existing duplicate data before deploying.

If SMTP delivery fails, the API returns `503`. The account stays pending
and can request a new email through the resend endpoint.
