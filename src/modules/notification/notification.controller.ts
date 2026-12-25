import { Router, Request, Response, NextFunction } from "express";
import { authenticate } from "../../common/middlewares/auth.middleware";
import { validate } from "../../common/middlewares/validation.middleware";
import { successResponse } from "../../common/responses/success.response";
import { notificationService } from "./notification.service";
import {
  listNotificationsQuerySchema,
  notificationIdParamSchema,
} from "./notification.validation";

const router = Router();

// 1. Get My Notifications
router.get(
  "/",
  authenticate,
  validate({ query: listNotificationsQuerySchema }),
  async (req: Request, res: Response, next: NextFunction): Promise<Response | void> => {
    try {
      const userId = (req as any).user.userId;
      const query = (res.locals.validatedQuery ?? req.query) as {
        page?: number | string;
        limit?: number | string;
      };
      const page = Number(query.page ?? 1) || 1;
      const limit = Number(query.limit ?? 20) || 20;

      const data = await notificationService.getMyNotifications(userId, page, limit);
      return successResponse({
        res,
        statusCode: 200,
        message: "Notifications retrieved successfully",
        data,
      });
    } catch (error) {
      return next(error);
    }
  }
);

// 2. Mark All As Read (ثابت قبل /:id/read)
router.patch(
  "/read-all",
  authenticate,
  async (req: Request, res: Response, next: NextFunction): Promise<Response | void> => {
    try {
      const userId = (req as any).user.userId;
      const data = await notificationService.markAllAsRead(userId);
      return successResponse({
        res,
        statusCode: 200,
        message: "All notifications marked as read",
        data,
      });
    } catch (error) {
      return next(error);
    }
  }
);

// 3. Mark Single Notification As Read
router.patch(
  "/:id/read",
  authenticate,
  validate({ params: notificationIdParamSchema }),
  async (
    req: Request<{ id: string }>,
    res: Response,
    next: NextFunction
  ): Promise<Response | void> => {
    try {
      const userId = (req as any).user.userId;
      const data = await notificationService.markAsRead(req.params.id, userId);
      return successResponse({
        res,
        statusCode: 200,
        message: "Notification marked as read",
        data,
      });
    } catch (error) {
      return next(error);
    }
  }
);

// 4. Delete Single Notification
router.delete(
  "/:id",
  authenticate,
  validate({ params: notificationIdParamSchema }),
  async (
    req: Request<{ id: string }>,
    res: Response,
    next: NextFunction
  ): Promise<Response | void> => {
    try {
      const userId = (req as any).user.userId;
      const data = await notificationService.deleteNotification(req.params.id, userId);
      return successResponse({
        res,
        statusCode: 200,
        message: "Notification deleted successfully",
        data,
      });
    } catch (error) {
      return next(error);
    }
  }
);

export { router as notificationRouter };










