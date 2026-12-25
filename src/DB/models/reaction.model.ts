import { Schema, model, Types, Document } from "mongoose";

export type ReactionTargetType = "POST" | "COMMENT";
export type ReactionType = "LIKE" | "LOVE" | "HAHA" | "SAD" | "ANGRY";

export interface IReaction extends Document {
  userId: Types.ObjectId;
  targetType: ReactionTargetType;
  targetId: Types.ObjectId;
  type: ReactionType;
  createdAt: Date;
  updatedAt: Date;
}

const reactionSchema = new Schema<IReaction>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    targetType: { type: String, enum: ["POST", "COMMENT"], required: true },
    targetId: { type: Schema.Types.ObjectId, required: true, index: true },
    type: {
      type: String,
      enum: ["LIKE", "LOVE", "HAHA", "SAD", "ANGRY"],
      default: "LIKE",
    },
  },
  { timestamps: true }
);

reactionSchema.index({ userId: 1, targetType: 1, targetId: 1 }, { unique: true });

export const ReactionModel = model<IReaction>("Reaction", reactionSchema);
