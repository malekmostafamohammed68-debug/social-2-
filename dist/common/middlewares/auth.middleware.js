"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authenticate = void 0;
const app_error_1 = require("../exceptions/app.error");
const redis_service_1 = require("../services/redis.service");
const token_service_1 = require("../services/token.service");
const authenticate = async (req, _res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            throw new app_error_1.UnauthorizedException("Authorization token is required");
        }
        const token = authHeader.split(" ")[1];
        if (!token) {
            throw new app_error_1.UnauthorizedException("Invalid authorization header");
        }
        const decoded = token_service_1.tokenService.verifyAccessToken(token);
        const isBlacklisted = await redis_service_1.redisService.exists(`blacklist:${token}`);
        if (isBlacklisted) {
            throw new app_error_1.UnauthorizedException("Token has been revoked. Please login again");
        }
        req.user = decoded;
        req.token = token;
        return next();
    }
    catch (error) {
        return next(error);
    }
};
exports.authenticate = authenticate;
