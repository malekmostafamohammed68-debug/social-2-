"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserGateway = void 0;
const user_events_1 = require("../modules/chat/user.events");
class UserGateway {
    userEvents = new user_events_1.UserEvents();
    register = (socket, io) => {
        this.userEvents.sendMessage(socket, io);
        this.userEvents.joinRoom(socket);
        this.userEvents.sendGroupMessage(socket, io);
    };
}
exports.UserGateway = UserGateway;
