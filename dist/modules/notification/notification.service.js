"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.notificationService = exports.NotificationService = void 0;
const notification_repository_1 = require("../../DB/repositories/notification.repository");
const app_error_1 = require("../../common/exceptions/app.error");
class NotificationService {
    createAlert = async (params) => {
        if (params.recipientId.toString() === params.senderId.toString()) {
            return null;
        }
        return notification_repository_1.notificationRepository.create({
            recipient_id: params.recipientId,
            sender_id: params.senderId,
            type: params.type,
            target_id: params.targetId,
        });
    };
    getMyNotifications = async (userId, page = 1, limit = 20) => {
        return notification_repository_1.notificationRepository.findByRecipient(userId, page, limit);
    };
    markAsRead = async (notificationId, userId) => {
        const updated = await notification_repository_1.notificationRepository.markAsRead(notificationId, userId);
        if (!updated) {
            throw new app_error_1.NotFoundException("Notification not found");
        }
        return updated;
    };
    markAllAsRead = async (userId) => {
        const updatedCount = await notification_repository_1.notificationRepository.markAllAsRead(userId);
        return { updatedCount };
    };
    deleteNotification = async (notificationId, userId) => {
        const deleted = await notification_repository_1.notificationRepository.deleteOneForUser(notificationId, userId);
        if (!deleted) {
            throw new app_error_1.NotFoundException("Notification not found");
        }
        return { deleted: true, id: notificationId };
    };
}
exports.NotificationService = NotificationService;
exports.notificationService = new NotificationService();
