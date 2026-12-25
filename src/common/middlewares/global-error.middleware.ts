import { NextFunction, Request, Response } from "express";
import { AppError } from "../exceptions/app.error";

export const globalErrorHandler = (
  err: Error | AppError,
  _req: Request,
  res: Response,
  _next: NextFunction
): Response => {
  const statusCode = err instanceof AppError ? err.statusCode : 500;
  const message = err.message || "Internal Server Error";
  const details = err instanceof AppError ? err.details : undefined;

  return res.status(statusCode).json({
    success: false,
    message,
    ...(details !== undefined && { details }),
    ...(process.env.NODE_ENV !== "production" && { stack: err.stack }),
  });
};
