import mongoose, { Schema, Document, Model, Types } from "mongoose";
import crypto from "node:crypto";

export type NotificationType =
  | "NEW_COMMENT"
  | "POST_LIKE"
  | "FRIEND_REQUEST"
  | "FRIEND_ACCEPTED"
  | "SYSTEM";

export interface INotification extends Document {
  _id: Types.ObjectId;
  notification_id: string;
  recipient_id: Types.ObjectId;
  sender_id: Types.ObjectId;
  type: NotificationType;
  target_id: Types.ObjectId;
  is_read: boolean;
  created_at: Date;
  updatedAt: Date;
}

const notificationSchema = new Schema<INotification>(
  {
    notification_id: {
      type: String,
      required: true,
      unique: true,
      index: true,
      default: () => `notif_${crypto.randomUUID()}`,
    },
    recipient_id: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    sender_id: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: [
        "NEW_COMMENT",
        "NEW_REPLY",
        "NEW_REACTION",
        "POST_LIKE",
        "FRIEND_REQUEST",
        "FRIEND_ACCEPTED",
        "SYSTEM",
      ],
      required: true,
    },
    target_id: {
      type: Schema.Types.ObjectId,
      required: true,
      index: true,
    },
    is_read: {
      type: Boolean,
      default: false,
      index: true,
    },
  },
  {
    timestamps: { createdAt: "created_at", updatedAt: "updatedAt" },
  }
);

notificationSchema.index({ recipient_id: 1, is_read: 1, created_at: -1 });

export const NotificationModel: Model<INotification> =
  mongoose.models.Notification ||
  mongoose.model<INotification>("Notification", notificationSchema);
