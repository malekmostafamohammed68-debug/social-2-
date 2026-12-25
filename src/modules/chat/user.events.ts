import { Server } from "socket.io";
import { IAuthSocket } from "../../gateway/gateway.interface";
import { chatService } from "./chat.service";

export class UserEvents {
  sendMessage = (socket: IAuthSocket, io: Server) => {
    return socket.on(
      "send_message",
      async (data: { content: string; sendTo: string }, ack?: (res: any) => void) => {
        try {
          const senderId = socket.credentials?.user?._id;
          if (!senderId) throw new Error("Unauthorized socket");

          const result = await chatService.sendOvoMessage({
            senderId,
            sendTo: data.sendTo,
            content: data.content,
            io,
          });
          if (ack) ack({ ok: true, data: result });
        } catch (error: any) {
          socket.emit("custom_connect_error", { message: error.message });
          if (ack) ack({ ok: false, message: error.message });
        }
      }
    );
  };

  joinRoom = (socket: IAuthSocket) => {
    return socket.on("join_room", async (data: { roomId: string }) => {
      try {
        await chatService.joinRoom(data.roomId, socket);
      } catch (error: any) {
        socket.emit("custom_connect_error", { message: error.message });
      }
    });
  };

  sendGroupMessage = (socket: IAuthSocket, io: Server) => {
    return socket.on(
      "send_group_message",
      async (data: { content: string; groupId: string }, ack?: (res: any) => void) => {
        try {
          const createdBy = socket.credentials?.user?._id;
          if (!createdBy) throw new Error("Unauthorized socket");

          const result = await chatService.sendGroupMessage({
            createdBy,
            groupId: data.groupId,
            content: data.content,
            io,
          });
          if (ack) ack({ ok: true, data: result });
        } catch (error: any) {
          socket.emit("custom_connect_error", { message: error.message });
          if (ack) ack({ ok: false, message: error.message });
        }
      }
    );
  };
}
