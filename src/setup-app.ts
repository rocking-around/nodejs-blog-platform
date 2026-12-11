import express, { type Express } from "express";
import { AUTH_PATH } from "./auth/constants/auth-paths.js";
import { authRouter } from "./auth/routers/auth.router.js";
import { securityDevicesRouter } from "./auth/routers/security-devices.router.js";
import { BLOGS_PATH } from "./blogs/constants/blogs-paths.js";
import { blogsRouter } from "./blogs/routers/blogs.router.js";
import { COMMENTS_PATH } from "./comments/constants/comments-paths.js";
import { commentsRouter } from "./comments/routers/comments.router.js";
import { env } from "./core/config/env.js";
import { pingDb } from "./db/mongo.db.js";
import { POSTS_PATH } from "./posts/constants/posts-paths.js";
import { postsRouter } from "./posts/routers/posts.router.js";
import { testingRouter } from "./testing/routers/testing.router.js";
import { USERS_PATH } from "./users/constants/users-paths.js";
import { usersRouter } from "./users/routers/users.router.js";

export const setupApp = (app: Express) => {
  app.set("trust proxy", env.trustSingleProxy ? 1 : false);
  app.use(express.json());
  app.get("/health", async (_req, res) => {
    await pingDb();
    return res.status(200).send({ status: "ok" });
  });
  app.use(`${env.apiPath}${BLOGS_PATH}`, blogsRouter);
  app.use(`${env.apiPath}${POSTS_PATH}`, postsRouter);
  app.use(`${env.apiPath}${USERS_PATH}`, usersRouter);
  app.use(`${env.apiPath}${AUTH_PATH}`, authRouter);
  app.use(`${env.apiPath}/security/devices`, securityDevicesRouter);
  app.use(`${env.apiPath}${COMMENTS_PATH}`, commentsRouter);
  app.use(`${env.apiPath}/testing`, testingRouter);

  return app;
};
