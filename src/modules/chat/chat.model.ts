import mongoose, { Schema, Document, Model, Types } from "mongoose";

export interface IChat extends Document {
  participants: Types.ObjectId[];
  groupName?: string | null;
  isGroup: boolean;
  messages: {
    senderId: Types.ObjectId;
    content: string;
    createdAt: Date;
  }[];
  createdAt: Date;
  updatedAt: Date;
}

const messageSchema = new Schema(
  {
    senderId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    content: { type: String, required: true, trim: true },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const chatSchema = new Schema<IChat>(
  {
    participants: [{ type: Schema.Types.ObjectId, ref: "User", required: true }],
    groupName: { type: String, default: null },
    isGroup: { type: Boolean, default: false },
    messages: [messageSchema],
  },
  { timestamps: true }
);

export const ChatModel: Model<IChat> =
  mongoose.models.Chat || mongoose.model<IChat>("Chat", chatSchema);
