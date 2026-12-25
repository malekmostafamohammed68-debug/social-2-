// src/gateway/gateway.ts
import { Server as HttpServer } from "http";
import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import { IAuthSocket } from "./gateway.interface";
import { UserGateway } from "./user.gateway";

let ioInstance: Server | undefined;
export const connectedSockets = new Map<string, string>();

export const initIo = (httpServer: HttpServer): Server => {
  const userGateway = new UserGateway();

  const io = new Server(httpServer, {
    cors: { origin: "*" },
  });

  io.use((socket: IAuthSocket, next) => {
    try {
      const rawToken =
        (socket.handshake.auth?.authorization as string | undefined) ||
        (socket.handshake.headers?.authorization as string | undefined);

      if (!rawToken) {
        return next(new Error("Missing socket auth token"));
      }

      const token = rawToken.startsWith("Bearer ") ? rawToken.slice(7) : rawToken;
      const secret = process.env.JWT_ACCESS_SECRET || "dev_secret";
      const decoded = jwt.verify(token, secret) as { userId?: string; id?: string; role?: string };
      const userId = decoded.userId || decoded.id;

      if (!userId) {
        return next(new Error("Invalid socket token payload"));
      }

      socket.credentials = {
        user: { _id: String(userId), role: decoded.role || "user" },
        tokenType: "access",
      };

      return next();
    } catch (err: any) {
      return next(new Error(err?.message || "Socket authentication failed"));
    }
  });

  io.on("connection", (socket: IAuthSocket) => {
    const userId = socket.credentials?.user?._id;
    if (userId) {
      connectedSockets.set(userId, socket.id);
    }

    userGateway.register(socket, io);

    socket.on("disconnect", () => {
      if (userId) {
        connectedSockets.delete(userId);
      }
    });
  });

  ioInstance = io;
  return io;
};

export const getIo = (): Server => {
  if (!ioInstance) {
    throw new Error("Socket.io not initialized! Call initIo first.");
  }
  return ioInstance;
};
