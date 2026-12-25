import { Types } from "mongoose";
import { Server } from "socket.io";
import { ChatModel } from "./chat.model";
import { connectedSockets } from "../../gateway/gateway";

export class ChatService {
  async sendOvoMessage(params: {
    senderId: string;
    sendTo: string;
    content: string;
    io: Server;
  }) {
    const senderObjId = new Types.ObjectId(params.senderId);
    const receiverObjId = new Types.ObjectId(params.sendTo);

    let chat = await ChatModel.findOne({
      isGroup: false,
      participants: { $all: [senderObjId, receiverObjId], $size: 2 },
    });

    if (!chat) {
      chat = await ChatModel.create({
        participants: [senderObjId, receiverObjId],
        isGroup: false,
        messages: [],
      });
    }

    const message = {
      senderId: senderObjId,
      content: params.content,
      createdAt: new Date(),
    };

    chat.messages.push(message as any);
    await chat.save();

    const payload = {
      chatId: String(chat._id),
      senderId: params.senderId,
      sendTo: params.sendTo,
      content: params.content,
      createdAt: message.createdAt,
    };

    const receiverSocketId = connectedSockets.get(params.sendTo);
    if (receiverSocketId) {
      params.io.to(receiverSocketId).emit("new_ovo_message", payload);
    }

    const senderSocketId = connectedSockets.get(params.senderId);
    if (senderSocketId) {
      params.io.to(senderSocketId).emit("message_sent", payload);
    }

    return payload;
  }

  async joinRoom(roomId: string, socket: any) {
    await socket.join(roomId);
    socket.emit("joined_room", { roomId });
  }

  async sendGroupMessage(params: {
    createdBy: string;
    groupId: string;
    content: string;
    io: Server;
  }) {
    const chat = await ChatModel.findByIdAndUpdate(
      params.groupId,
      {
        $push: {
          messages: {
            senderId: new Types.ObjectId(params.createdBy),
            content: params.content,
            createdAt: new Date(),
          },
        },
      },
      { new: true }
    );

    if (!chat) {
      throw new Error("Group chat not found");
    }

    const payload = {
      groupId: params.groupId,
      senderId: params.createdBy,
      content: params.content,
      createdAt: new Date(),
    };

    params.io.to(params.groupId).emit("new_group_message", payload);
    return payload;
  }
}

export const chatService = new ChatService();
