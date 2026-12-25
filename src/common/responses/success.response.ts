import { Response } from "express";

interface ISuccessResponse<T = unknown> {
  res: Response;
  message?: string;
  statusCode?: number;
  data?: T;
}

export const successResponse = <T>({
  res,
  message = "Done",
  statusCode = 200,
  data,
}: ISuccessResponse<T>): Response => {
  return res.status(statusCode).json({
    success: true,
    message,
    ...(data !== undefined && { data }),
  });
};
