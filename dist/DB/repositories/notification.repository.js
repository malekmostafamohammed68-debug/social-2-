"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.notificationRepository = exports.NotificationRepository = void 0;
const mongoose_1 = require("mongoose");
const notification_model_1 = require("../models/notification.model");
class NotificationRepository {
    async create(data) {
        return notification_model_1.NotificationModel.create(data);
    }
    async findByRecipient(recipientId, page = 1, limit = 20) {
        const skip = (page - 1) * limit;
        const [items, total, unreadCount] = await Promise.all([
            notification_model_1.NotificationModel.find({ recipient_id: recipientId })
                .sort({ created_at: -1 })
                .skip(skip)
                .limit(limit)
                .populate("sender_id", "firstName lastName email"),
            notification_model_1.NotificationModel.countDocuments({ recipient_id: recipientId }),
            notification_model_1.NotificationModel.countDocuments({
                recipient_id: recipientId,
                is_read: false,
            }),
        ]);
        return { items, total, unreadCount, page, limit };
    }
    async markAsRead(id, recipientId) {
        const filter = mongoose_1.Types.ObjectId.isValid(id)
            ? {
                $or: [{ _id: id }, { notification_id: id }],
                recipient_id: recipientId,
            }
            : {
                notification_id: id,
                recipient_id: recipientId,
            };
        return notification_model_1.NotificationModel.findOneAndUpdate(filter, { $set: { is_read: true } }, { new: true });
    }
    async markAllAsRead(recipientId) {
        const result = await notification_model_1.NotificationModel.updateMany({ recipient_id: recipientId, is_read: false }, { $set: { is_read: true } });
        return result.modifiedCount ?? 0;
    }
    async deleteOneForUser(id, recipientId) {
        const filter = mongoose_1.Types.ObjectId.isValid(id)
            ? {
                $or: [{ _id: id }, { notification_id: id }],
                recipient_id: recipientId,
            }
            : {
                notification_id: id,
                recipient_id: recipientId,
            };
        return notification_model_1.NotificationModel.findOneAndDelete(filter);
    }
    async deleteByTargets(targetIds) {
        if (targetIds.length === 0)
            return;
        await notification_model_1.NotificationModel.deleteMany({ target_id: { $in: targetIds } });
    }
}
exports.NotificationRepository = NotificationRepository;
exports.notificationRepository = new NotificationRepository();
