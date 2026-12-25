import { Types } from "mongoose";
import {
  NotificationModel,
  INotification,
  NotificationType,
} from "../models/notification.model";

export interface ICreateNotificationInput {
  recipient_id: string | Types.ObjectId;
  sender_id: string | Types.ObjectId;
  type: NotificationType;
  target_id: string | Types.ObjectId;
}

export class NotificationRepository {
  async create(data: ICreateNotificationInput): Promise<INotification> {
    return NotificationModel.create(data);
  }

  async findByRecipient(
    recipientId: string | Types.ObjectId,
    page = 1,
    limit = 20
  ) {
    const skip = (page - 1) * limit;
    const [items, total, unreadCount] = await Promise.all([
      NotificationModel.find({ recipient_id: recipientId })
        .sort({ created_at: -1 })
        .skip(skip)
        .limit(limit)
        .populate("sender_id", "firstName lastName email"),
      NotificationModel.countDocuments({ recipient_id: recipientId }),
      NotificationModel.countDocuments({
        recipient_id: recipientId,
        is_read: false,
      }),
    ]);

    return { items, total, unreadCount, page, limit };
  }

  async markAsRead(id: string, recipientId: string | Types.ObjectId) {
    const filter = Types.ObjectId.isValid(id)
      ? {
          $or: [{ _id: id }, { notification_id: id }],
          recipient_id: recipientId,
        }
      : {
          notification_id: id,
          recipient_id: recipientId,
        };

    return NotificationModel.findOneAndUpdate(
      filter,
      { $set: { is_read: true } },
      { new: true }
    );
  }

  async markAllAsRead(recipientId: string | Types.ObjectId) {
    const result = await NotificationModel.updateMany(
      { recipient_id: recipientId, is_read: false },
      { $set: { is_read: true } }
    );
    return result.modifiedCount ?? 0;
  }

  async deleteOneForUser(id: string, recipientId: string | Types.ObjectId) {
    const filter = Types.ObjectId.isValid(id)
      ? {
          $or: [{ _id: id }, { notification_id: id }],
          recipient_id: recipientId,
        }
      : {
          notification_id: id,
          recipient_id: recipientId,
        };

    return NotificationModel.findOneAndDelete(filter);
  }

  async deleteByTargets(targetIds: Types.ObjectId[]) {
    if (targetIds.length === 0) return;
    await NotificationModel.deleteMany({ target_id: { $in: targetIds } });
  }
}

export const notificationRepository = new NotificationRepository();









// import { Types } from "mongoose";
// import {
//   INotification,
//   NotificationModel,
//   NotificationType,
// } from "../models/notification.model";

// export interface ICreateNotificationInput {
//   recipient_id: string | Types.ObjectId;
//   sender_id: string | Types.ObjectId;
//   type: NotificationType;
//   target_id: string | Types.ObjectId;
// }

// export class NotificationRepository {
//   async create(data: ICreateNotificationInput): Promise<INotification> {
//     return NotificationModel.create(data);
//   }

//   async findByRecipient(
//     recipientId: string | Types.ObjectId,
//     page = 1,
//     limit = 20
//   ) {
//     const skip = (page - 1) * limit;
//     const [items, total, unreadCount] = await Promise.all([
//       NotificationModel.find({ recipient_id: recipientId })
//         .sort({ created_at: -1 })
//         .skip(skip)
//         .limit(limit)
//         .populate("sender_id", "firstName lastName email"),
//       NotificationModel.countDocuments({ recipient_id: recipientId }),
//       NotificationModel.countDocuments({
//         recipient_id: recipientId,
//         is_read: false,
//       }),
//     ]);

//     return { items, total, unreadCount, page, limit };
//   }

//   async markAsRead(id: string, recipientId: string | Types.ObjectId) {
//   const filter = Types.ObjectId.isValid(id)
//     ? { $or: [{ _id: id }, { notification_id: id }], recipient_id: recipientId }
//     : { notification_id: id, recipient_id: recipientId };

//   return NotificationModel.findOneAndUpdate(
//     filter,
//     { $set: { is_read: true } },
//     { new: true }
//   );
// }


//   // async markAsRead(
//   //   notificationId: string,
//   //   recipientId: string | Types.ObjectId
//   // ): Promise<INotification | null> {
//   //   const filter = Types.ObjectId.isValid(notificationId)
//   //     ? {
//   //         $or: [{ _id: notificationId }, { notification_id: notificationId }],
//   //         recipient_id: recipientId,
//   //       }
//   //     : { notification_id: notificationId, recipient_id: recipientId };

//   //   return NotificationModel.findOneAndUpdate(
//   //     filter,
//   //     { $set: { is_read: true } },
//   //     { new: true }
//   //   );
//   // }

//   async markAllAsRead(recipientId: string | Types.ObjectId): Promise<number> {
//     const result = await NotificationModel.updateMany(
//       { recipient_id: recipientId, is_read: false },
//       { $set: { is_read: true } }
//     );
//     return result.modifiedCount ?? 0;
//   }
// }

// export const notificationRepository = new NotificationRepository();
