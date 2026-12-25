"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.envConfig = void 0;
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config({ path: ".env.development" });
exports.envConfig = {
    nodeEnv: process.env.NODE_ENV || "development",
    port: Number(process.env.PORT) || 3000,
    mongoUri: process.env.DB_URI || "mongodb://127.0.0.1:27017/social_app",
    saltRounds: Number(process.env.SALT_ROUNDS) || 10,
    encryptionSecret: process.env.ENCRYPTION_SECRET || "change-this-to-a-strong-32-char-secret-key!!",
    emailUser: process.env.APP_EMAIL || "malekmostafamohammed68@gmail.com",
    emailPass: process.env.APP_PASSWORD || "ugkd hfwg kqfi tijg",
    redisUrl: process.env.REDIS_URL || "redis://127.0.0.1:6379",
    jwtAccessSecret: process.env.JWT_ACCESS_SECRET || "access-secret",
    jwtRefreshSecret: process.env.JWT_REFRESH_SECRET || "refresh-secret",
    jwtAccessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN || "15m",
    jwtRefreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || "7d",
    googleClientId: process.env.WEB_CLIENT_IDS || "843634052415-viggarhcafk9h4h68o70kttrd1uuvfur.apps.googleusercontent.com",
    origin: process.env.ORIGINS || "http://127.0.0.1:5500,http://127.0.0.1:5501,http://127.0.0.1:4200,http://localhost:5173,http://127.0.0.1:5173",
};
