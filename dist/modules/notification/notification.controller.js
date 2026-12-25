"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.notificationRouter = void 0;
const express_1 = require("express");
const auth_middleware_1 = require("../../common/middlewares/auth.middleware");
const validation_middleware_1 = require("../../common/middlewares/validation.middleware");
const success_response_1 = require("../../common/responses/success.response");
const notification_service_1 = require("./notification.service");
const notification_validation_1 = require("./notification.validation");
const router = (0, express_1.Router)();
exports.notificationRouter = router;
router.get("/", auth_middleware_1.authenticate, (0, validation_middleware_1.validate)({ query: notification_validation_1.listNotificationsQuerySchema }), async (req, res, next) => {
    try {
        const userId = req.user.userId;
        const query = (res.locals.validatedQuery ?? req.query);
        const page = Number(query.page ?? 1) || 1;
        const limit = Number(query.limit ?? 20) || 20;
        const data = await notification_service_1.notificationService.getMyNotifications(userId, page, limit);
        return (0, success_response_1.successResponse)({
            res,
            statusCode: 200,
            message: "Notifications retrieved successfully",
            data,
        });
    }
    catch (error) {
        return next(error);
    }
});
router.patch("/read-all", auth_middleware_1.authenticate, async (req, res, next) => {
    try {
        const userId = req.user.userId;
        const data = await notification_service_1.notificationService.markAllAsRead(userId);
        return (0, success_response_1.successResponse)({
            res,
            statusCode: 200,
            message: "All notifications marked as read",
            data,
        });
    }
    catch (error) {
        return next(error);
    }
});
router.patch("/:id/read", auth_middleware_1.authenticate, (0, validation_middleware_1.validate)({ params: notification_validation_1.notificationIdParamSchema }), async (req, res, next) => {
    try {
        const userId = req.user.userId;
        const data = await notification_service_1.notificationService.markAsRead(req.params.id, userId);
        return (0, success_response_1.successResponse)({
            res,
            statusCode: 200,
            message: "Notification marked as read",
            data,
        });
    }
    catch (error) {
        return next(error);
    }
});
router.delete("/:id", auth_middleware_1.authenticate, (0, validation_middleware_1.validate)({ params: notification_validation_1.notificationIdParamSchema }), async (req, res, next) => {
    try {
        const userId = req.user.userId;
        const data = await notification_service_1.notificationService.deleteNotification(req.params.id, userId);
        return (0, success_response_1.successResponse)({
            res,
            statusCode: 200,
            message: "Notification deleted successfully",
            data,
        });
    }
    catch (error) {
        return next(error);
    }
});
