import { Router } from "express";
import { body } from "express-validator";
import { inputValidationResultMiddleware } from "../../core/middleware/input-validation-result.middleware.js";
import {
  emailValidationMiddleware,
  userInputValidationMiddlewares,
} from "../../users/validation/user.input-dto.validation-middlewares.js";
import { authRateLimitMiddleware } from "../middleware/auth-rate-limit.middleware.js";
import { bearerAuthMiddleware } from "../middleware/bearer-auth.middleware.js";
import { refreshSessionMiddleware } from "../middleware/refresh-session.middleware.js";
import { loginInputValidationMiddlewares } from "../validation/login.input-dto.validation-middlewares.js";
import { loginHandler } from "./handlers/login.handler.js";
import { logoutHandler } from "./handlers/logout.handler.js";
import { meHandler } from "./handlers/me.handler.js";
import { refreshTokenHandler } from "./handlers/refresh-token.handler.js";
import {
  confirmRegistrationHandler,
  registrationHandler,
  resendRegistrationEmailHandler,
} from "./handlers/registration.handlers.js";

export const authRouter: Router = Router({});

authRouter.post(
  "/login",
  authRateLimitMiddleware,
  loginInputValidationMiddlewares,
  inputValidationResultMiddleware,
  loginHandler,
);
authRouter.post("/refresh-token", refreshSessionMiddleware, refreshTokenHandler);
authRouter.post("/logout", refreshSessionMiddleware, logoutHandler);
authRouter.get("/me", bearerAuthMiddleware, meHandler);

authRouter.post(
  "/registration",
  authRateLimitMiddleware,
  userInputValidationMiddlewares,
  inputValidationResultMiddleware,
  registrationHandler,
);
authRouter.post(
  "/registration-confirmation",
  authRateLimitMiddleware,
  body("code")
    .isString()
    .withMessage("code must be a string")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("code is required"),
  inputValidationResultMiddleware,
  confirmRegistrationHandler,
);
authRouter.post(
  "/registration-email-resending",
  authRateLimitMiddleware,
  emailValidationMiddleware(),
  inputValidationResultMiddleware,
  resendRegistrationEmailHandler,
);
