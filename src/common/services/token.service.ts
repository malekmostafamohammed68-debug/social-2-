import crypto from "node:crypto";
import jwt, { SignOptions } from "jsonwebtoken";
import type { StringValue } from "ms";
import { envConfig } from "../config/env.config";
import { UnauthorizedException } from "../exceptions/app.error";
import { IAuthUserPayload } from "../types/express.d";

export class TokenService {
  generateAccessToken(payload: Omit<IAuthUserPayload, "jti">): string {
    const jti = crypto.randomUUID();
    const expiresIn = (envConfig.jwtAccessExpiresIn || "15m") as StringValue;
    const options: SignOptions = { expiresIn };
    return jwt.sign({ ...payload, jti }, envConfig.jwtAccessSecret, options);
  }

  generateRefreshToken(payload: Omit<IAuthUserPayload, "jti">): string {
    const jti = crypto.randomUUID();
    const expiresIn = (envConfig.jwtRefreshExpiresIn || "7d") as StringValue;
    const options: SignOptions = { expiresIn };
    return jwt.sign({ ...payload, jti }, envConfig.jwtRefreshSecret, options);
  }

  verifyAccessToken(token: string): IAuthUserPayload {
    try {
      return jwt.verify(token, envConfig.jwtAccessSecret) as IAuthUserPayload;
    } catch {
      throw new UnauthorizedException("Invalid or expired access token");
    }
  }

  verifyRefreshToken(token: string): IAuthUserPayload {
    try {
      return jwt.verify(token, envConfig.jwtRefreshSecret) as IAuthUserPayload;
    } catch {
      throw new UnauthorizedException("Invalid or expired refresh token");
    }
  }
}

export const tokenService = new TokenService();
