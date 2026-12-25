import http from "http";
import express, { NextFunction, Request, Response } from "express";
import { createHandler } from "graphql-http/lib/use/express";
import { schema } from "./graphql/schema";
import { buildGqlContext } from "./graphql/context";
import { initIo } from "./gateway/gateway";
import { envConfig } from "./common/config/env.config";
import { NotFoundException } from "./common/exceptions/app.error";
import { globalErrorHandler } from "./common/middlewares/global-error.middleware";
import { redisService } from "./common/services/redis.service";
import { connectDB } from "./DB/connection";
import modulesRouter from "./modules";
import dns from "node:dns/promises";
import { postRouter } from "./modules/post/post.controller";
import {
  commentsRouter,
  postCommentsRouter,
} from "./modules/comment/comment.controller";
import { notificationRouter } from "./modules/notification/notification.controller";
import { reactionRouter } from "./modules/reaction/reaction.controller";

dns.setServers(["8.8.8.8", "1.1.1.1"]);



const app = express();


app.use(express.json());
app.use(modulesRouter);

app.use("/posts", postRouter);
app.use("/posts/:postId/comments", postCommentsRouter);
app.use("/comments", commentsRouter);
app.use("/notifications", notificationRouter);
app.use("/reactions", reactionRouter);
app.all("/graphql", async (req, res, next) => {
  const context = await buildGqlContext(req);
  const handler = createHandler({
    schema,
    context: () => ({ ...context }) as unknown as Record<PropertyKey, unknown>,
  });
  return handler(req, res, next);
});

const httpServer = http.createServer(app);
initIo(httpServer);




const bootstrap = async (): Promise<void> => {
  await connectDB();
  await redisService.connect();

  const httpServer = http.createServer(app);
  initIo(httpServer);

  const PORT = Number(process.env.PORT || envConfig.port || 3000);
  httpServer.listen(PORT, () => {
    console.log(`Server + GraphQL + Socket.io running on http://localhost:${PORT}`);
  });

  app.use(globalErrorHandler);
  app.use((req: Request, _res: Response, next: NextFunction) => {
    next(new NotFoundException(`Route ${req.originalUrl} not found`));
  });
};

bootstrap();





