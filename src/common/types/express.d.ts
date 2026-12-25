import { UserRole } from "../../DB/models/user.model";

export interface IAuthUserPayload {
  userId: string;
  email: string;
  role: UserRole;
  jti?: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: IAuthUserPayload;
      token?: string;
    }
  }
}
