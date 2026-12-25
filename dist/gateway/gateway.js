"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getIo = exports.initIo = exports.connectedSockets = void 0;
const socket_io_1 = require("socket.io");
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const user_gateway_1 = require("./user.gateway");
let ioInstance;
exports.connectedSockets = new Map();
const initIo = (httpServer) => {
    const userGateway = new user_gateway_1.UserGateway();
    const io = new socket_io_1.Server(httpServer, {
        cors: { origin: "*" },
    });
    io.use((socket, next) => {
        try {
            const rawToken = socket.handshake.auth?.authorization ||
                socket.handshake.headers?.authorization;
            if (!rawToken) {
                return next(new Error("Missing socket auth token"));
            }
            const token = rawToken.startsWith("Bearer ") ? rawToken.slice(7) : rawToken;
            const secret = process.env.JWT_ACCESS_SECRET || "dev_secret";
            const decoded = jsonwebtoken_1.default.verify(token, secret);
            const userId = decoded.userId || decoded.id;
            if (!userId) {
                return next(new Error("Invalid socket token payload"));
            }
            socket.credentials = {
                user: { _id: String(userId), role: decoded.role || "user" },
                tokenType: "access",
            };
            return next();
        }
        catch (err) {
            return next(new Error(err?.message || "Socket authentication failed"));
        }
    });
    io.on("connection", (socket) => {
        const userId = socket.credentials?.user?._id;
        if (userId) {
            exports.connectedSockets.set(userId, socket.id);
        }
        userGateway.register(socket, io);
        socket.on("disconnect", () => {
            if (userId) {
                exports.connectedSockets.delete(userId);
            }
        });
    });
    ioInstance = io;
    return io;
};
exports.initIo = initIo;
const getIo = () => {
    if (!ioInstance) {
        throw new Error("Socket.io not initialized! Call initIo first.");
    }
    return ioInstance;
};
exports.getIo = getIo;
