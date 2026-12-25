"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.tokenService = exports.TokenService = void 0;
const node_crypto_1 = __importDefault(require("node:crypto"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const env_config_1 = require("../config/env.config");
const app_error_1 = require("../exceptions/app.error");
class TokenService {
    generateAccessToken(payload) {
        const jti = node_crypto_1.default.randomUUID();
        const expiresIn = (env_config_1.envConfig.jwtAccessExpiresIn || "15m");
        const options = { expiresIn };
        return jsonwebtoken_1.default.sign({ ...payload, jti }, env_config_1.envConfig.jwtAccessSecret, options);
    }
    generateRefreshToken(payload) {
        const jti = node_crypto_1.default.randomUUID();
        const expiresIn = (env_config_1.envConfig.jwtRefreshExpiresIn || "7d");
        const options = { expiresIn };
        return jsonwebtoken_1.default.sign({ ...payload, jti }, env_config_1.envConfig.jwtRefreshSecret, options);
    }
    verifyAccessToken(token) {
        try {
            return jsonwebtoken_1.default.verify(token, env_config_1.envConfig.jwtAccessSecret);
        }
        catch {
            throw new app_error_1.UnauthorizedException("Invalid or expired access token");
        }
    }
    verifyRefreshToken(token) {
        try {
            return jsonwebtoken_1.default.verify(token, env_config_1.envConfig.jwtRefreshSecret);
        }
        catch {
            throw new app_error_1.UnauthorizedException("Invalid or expired refresh token");
        }
    }
}
exports.TokenService = TokenService;
exports.tokenService = new TokenService();
