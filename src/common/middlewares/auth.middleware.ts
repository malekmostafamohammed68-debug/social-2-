import { NextFunction, Request, Response } from "express";
import { UnauthorizedException } from "../exceptions/app.error";
import { redisService } from "../services/redis.service";
import { tokenService } from "../services/token.service";

export const authenticate = async (
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      throw new UnauthorizedException("Authorization token is required");
    }

    const token = authHeader.split(" ")[1];
    if (!token) {
      throw new UnauthorizedException("Invalid authorization header");
    }

    const decoded = tokenService.verifyAccessToken(token);

    const isBlacklisted = await redisService.exists(`blacklist:${token}`);
    if (isBlacklisted) {
      throw new UnauthorizedException("Token has been revoked. Please login again");
    }

    req.user = decoded;
    req.token = token;
    return next();
  } catch (error) {
    return next(error);
  }
};
