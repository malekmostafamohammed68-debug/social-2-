"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.requireAuth = exports.buildGqlContext = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const buildGqlContext = async (req) => {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith("Bearer ")) {
        return { user: null };
    }
    const token = authHeader.slice(7);
    try {
        const secret = process.env.JWT_ACCESS_SECRET || "dev_secret";
        const decoded = jsonwebtoken_1.default.verify(token, secret);
        const userId = decoded.userId || decoded.id;
        if (!userId)
            return { user: null };
        return { user: decoded.role ? { userId, role: decoded.role } : { userId } };
    }
    catch {
        return { user: null };
    }
};
exports.buildGqlContext = buildGqlContext;
const requireAuth = (ctx) => {
    if (!ctx.user?.userId) {
        throw new Error("Unauthorized: Bearer token is required");
    }
    return ctx.user;
};
exports.requireAuth = requireAuth;
