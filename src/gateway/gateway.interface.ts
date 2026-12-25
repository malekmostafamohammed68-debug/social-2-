import { Socket } from "socket.io";

export interface ISocketUser {
  _id: string;
  role?: string;
}

export interface IAuthSocket extends Socket {
  credentials?: {
    user?: ISocketUser;
    tokenType?: string;
  };
}
