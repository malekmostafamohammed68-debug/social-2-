import mongoose, { Schema, Document, Model, Types } from "mongoose";

export interface IPost extends Document {
  _id: Types.ObjectId;
  content: string;
  author: Types.ObjectId;
  isDeleted: boolean;
  deletedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const postSchema = new Schema<IPost>(
  {
    content: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 5000,
    },
    author: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    isDeleted: {
      type: Boolean,
      default: false,
      index: true,
    },
    deletedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

postSchema.pre(/^find/, function () {
  const query = this as mongoose.Query<any, IPost>;
  if (!query.getOptions().includeDeleted) {
    query.where({ isDeleted: { $ne: true } });
  }
});

export const PostModel: Model<IPost> =
  mongoose.models.Post || mongoose.model<IPost>("Post", postSchema);
