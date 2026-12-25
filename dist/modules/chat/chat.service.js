"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.chatService = exports.ChatService = void 0;
const mongoose_1 = require("mongoose");
const chat_model_1 = require("./chat.model");
const gateway_1 = require("../../gateway/gateway");
class ChatService {
    async sendOvoMessage(params) {
        const senderObjId = new mongoose_1.Types.ObjectId(params.senderId);
        const receiverObjId = new mongoose_1.Types.ObjectId(params.sendTo);
        let chat = await chat_model_1.ChatModel.findOne({
            isGroup: false,
            participants: { $all: [senderObjId, receiverObjId], $size: 2 },
        });
        if (!chat) {
            chat = await chat_model_1.ChatModel.create({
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
        chat.messages.push(message);
        await chat.save();
        const payload = {
            chatId: String(chat._id),
            senderId: params.senderId,
            sendTo: params.sendTo,
            content: params.content,
            createdAt: message.createdAt,
        };
        const receiverSocketId = gateway_1.connectedSockets.get(params.sendTo);
        if (receiverSocketId) {
            params.io.to(receiverSocketId).emit("new_ovo_message", payload);
        }
        const senderSocketId = gateway_1.connectedSockets.get(params.senderId);
        if (senderSocketId) {
            params.io.to(senderSocketId).emit("message_sent", payload);
        }
        return payload;
    }
    async joinRoom(roomId, socket) {
        await socket.join(roomId);
        socket.emit("joined_room", { roomId });
    }
    async sendGroupMessage(params) {
        const chat = await chat_model_1.ChatModel.findByIdAndUpdate(params.groupId, {
            $push: {
                messages: {
                    senderId: new mongoose_1.Types.ObjectId(params.createdBy),
                    content: params.content,
                    createdAt: new Date(),
                },
            },
        }, { new: true });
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
exports.ChatService = ChatService;
exports.chatService = new ChatService();
