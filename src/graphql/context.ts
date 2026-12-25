import { Request } from "express";
import jwt from "jsonwebtoken";

export interface IGqlUser {
  userId: string;
  role?: string;
}

export interface IGqlContext {
  user: IGqlUser | null;
}

export const buildGqlContext = async (req: Request): Promise<IGqlContext> => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith("Bearer ")) {
    return { user: null };
  }

  const token = authHeader.slice(7);
  try {
    const secret = process.env.JWT_ACCESS_SECRET || "dev_secret";
    const decoded = jwt.verify(token, secret) as { userId?: string; id?: string; role?: string };
    const userId = decoded.userId || decoded.id;
    if (!userId) return { user: null };
    return { user: decoded.role ? { userId, role: decoded.role } : { userId } };
  } catch {
    return { user: null };
  }
};

export const requireAuth = (ctx: IGqlContext): IGqlUser => {
  if (!ctx.user?.userId) {
    throw new Error("Unauthorized: Bearer token is required");
  }
  return ctx.user;
};
