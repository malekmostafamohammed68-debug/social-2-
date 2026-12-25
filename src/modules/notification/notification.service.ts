import { Types } from "mongoose";
import { notificationRepository } from "../../DB/repositories/notification.repository";
import { NotificationType } from "../../DB/models/notification.model";
import { NotFoundException } from "../../common/exceptions/app.error";

export interface ICreateAlertParams {
  recipientId: string | Types.ObjectId;
  senderId: string | Types.ObjectId;
  type: NotificationType;
  targetId: string | Types.ObjectId;
}

export class NotificationService {
  createAlert = async (params: ICreateAlertParams) => {
    if (params.recipientId.toString() === params.senderId.toString()) {
      return null;
    }

    return notificationRepository.create({
      recipient_id: params.recipientId,
      sender_id: params.senderId,
      type: params.type,
      target_id: params.targetId,
    });
  };

  getMyNotifications = async (userId: string, page = 1, limit = 20) => {
    return notificationRepository.findByRecipient(userId, page, limit);
  };

  markAsRead = async (notificationId: string, userId: string) => {
    const updated = await notificationRepository.markAsRead(
      notificationId,
      userId
    );
    if (!updated) {
      throw new NotFoundException("Notification not found");
    }
    return updated;
  };

  markAllAsRead = async (userId: string) => {
    const updatedCount = await notificationRepository.markAllAsRead(userId);
    return { updatedCount };
  };

  deleteNotification = async (notificationId: string, userId: string) => {
    const deleted = await notificationRepository.deleteOneForUser(
      notificationId,
      userId
    );
    if (!deleted) {
      throw new NotFoundException("Notification not found");
    }
    return { deleted: true, id: notificationId };
  };
}

export const notificationService = new NotificationService();











