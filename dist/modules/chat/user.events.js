"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserEvents = void 0;
const chat_service_1 = require("./chat.service");
class UserEvents {
    sendMessage = (socket, io) => {
        return socket.on("send_message", async (data, ack) => {
            try {
                const senderId = socket.credentials?.user?._id;
                if (!senderId)
                    throw new Error("Unauthorized socket");
                const result = await chat_service_1.chatService.sendOvoMessage({
                    senderId,
                    sendTo: data.sendTo,
                    content: data.content,
                    io,
                });
                if (ack)
                    ack({ ok: true, data: result });
            }
            catch (error) {
                socket.emit("custom_connect_error", { message: error.message });
                if (ack)
                    ack({ ok: false, message: error.message });
            }
        });
    };
    joinRoom = (socket) => {
        return socket.on("join_room", async (data) => {
            try {
                await chat_service_1.chatService.joinRoom(data.roomId, socket);
            }
            catch (error) {
                socket.emit("custom_connect_error", { message: error.message });
            }
        });
    };
    sendGroupMessage = (socket, io) => {
        return socket.on("send_group_message", async (data, ack) => {
            try {
                const createdBy = socket.credentials?.user?._id;
                if (!createdBy)
                    throw new Error("Unauthorized socket");
                const result = await chat_service_1.chatService.sendGroupMessage({
                    createdBy,
                    groupId: data.groupId,
                    content: data.content,
                    io,
                });
                if (ack)
                    ack({ ok: true, data: result });
            }
            catch (error) {
                socket.emit("custom_connect_error", { message: error.message });
                if (ack)
                    ack({ ok: false, message: error.message });
            }
        });
    };
}
exports.UserEvents = UserEvents;
