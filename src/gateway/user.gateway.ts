// src/gateway/user.gateway.ts
import { Server } from "socket.io";
import { IAuthSocket } from "./gateway.interface";
import { UserEvents } from "../modules/chat/user.events";

export class UserGateway {
  private userEvents = new UserEvents();

  register = (socket: IAuthSocket, io: Server) => {
    this.userEvents.sendMessage(socket, io);
    this.userEvents.joinRoom(socket);
    this.userEvents.sendGroupMessage(socket, io);
  };
}
