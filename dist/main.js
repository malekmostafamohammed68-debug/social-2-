"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const http_1 = __importDefault(require("http"));
const express_1 = __importDefault(require("express"));
const express_2 = require("graphql-http/lib/use/express");
const schema_1 = require("./graphql/schema");
const context_1 = require("./graphql/context");
const gateway_1 = require("./gateway/gateway");
const env_config_1 = require("./common/config/env.config");
const app_error_1 = require("./common/exceptions/app.error");
const global_error_middleware_1 = require("./common/middlewares/global-error.middleware");
const redis_service_1 = require("./common/services/redis.service");
const connection_1 = require("./DB/connection");
const modules_1 = __importDefault(require("./modules"));
const promises_1 = __importDefault(require("node:dns/promises"));
const post_controller_1 = require("./modules/post/post.controller");
const comment_controller_1 = require("./modules/comment/comment.controller");
const notification_controller_1 = require("./modules/notification/notification.controller");
const reaction_controller_1 = require("./modules/reaction/reaction.controller");
promises_1.default.setServers(["8.8.8.8", "1.1.1.1"]);
const app = (0, express_1.default)();
app.use(express_1.default.json());
app.use(modules_1.default);
app.use("/posts", post_controller_1.postRouter);
app.use("/posts/:postId/comments", comment_controller_1.postCommentsRouter);
app.use("/comments", comment_controller_1.commentsRouter);
app.use("/notifications", notification_controller_1.notificationRouter);
app.use("/reactions", reaction_controller_1.reactionRouter);
app.all("/graphql", async (req, res, next) => {
    const context = await (0, context_1.buildGqlContext)(req);
    const handler = (0, express_2.createHandler)({
        schema: schema_1.schema,
        context: () => ({ ...context }),
    });
    return handler(req, res, next);
});
const httpServer = http_1.default.createServer(app);
(0, gateway_1.initIo)(httpServer);
const bootstrap = async () => {
    await (0, connection_1.connectDB)();
    await redis_service_1.redisService.connect();
    const httpServer = http_1.default.createServer(app);
    (0, gateway_1.initIo)(httpServer);
    const PORT = Number(process.env.PORT || env_config_1.envConfig.port || 3000);
    httpServer.listen(PORT, () => {
        console.log(`Server + GraphQL + Socket.io running on http://localhost:${PORT}`);
    });
    app.use(global_error_middleware_1.globalErrorHandler);
    app.use((req, _res, next) => {
        next(new app_error_1.NotFoundException(`Route ${req.originalUrl} not found`));
    });
};
bootstrap();
