import mongoose, { Schema, Document, Model, Types } from "mongoose";

export interface IComment extends Document {
  _id: Types.ObjectId;
  content: string;
  post: Types.ObjectId;
  author: Types.ObjectId;
  parent_id?: Types.ObjectId | null;
  isDeleted: boolean;
  deletedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const commentSchema = new Schema<IComment>(
  {
    content: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 2000,
    },
    post: {
      type: Schema.Types.ObjectId,
      ref: "Post",
      required: true,
      index: true,
    },
    author: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    parent_id: {
      type: Schema.Types.ObjectId,
      ref: "Comment",
      default: null,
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

commentSchema.pre(/^find/, function () {
  const query = this as mongoose.Query<any, IComment>;
  if (!query.getOptions().includeDeleted) {
    query.where({ isDeleted: { $ne: true } });
  }
});

export const CommentModel: Model<IComment> =
  mongoose.models.Comment || mongoose.model<IComment>("Comment", commentSchema);












// import mongoose, { Schema, Document, Model, Types } from "mongoose";

// export interface IComment extends Document {
//   _id: Types.ObjectId;
//   content: string;
//   post: Types.ObjectId;
//   author: Types.ObjectId;
//   isDeleted: boolean;
//   deletedAt?: Date | null;
//   createdAt: Date;
//   updatedAt: Date;
// }

// const commentSchema = new Schema<IComment>(
//   {
//     content: {
//       type: String,
//       required: true,
//       trim: true,
//       minlength: 1,
//       maxlength: 2000,
//     },
//     post: {
//       type: Schema.Types.ObjectId,
//       ref: "Post",
//       required: true,
//       index: true,
//     },
//     author: {
//       type: Schema.Types.ObjectId,
//       ref: "User",
//       required: true,
//       index: true,
//     },
//     isDeleted: {
//       type: Boolean,
//       default: false,
//       index: true,
//     },
//     deletedAt: {
//       type: Date,
//       default: null,
//     },
//   },
//   {
//     timestamps: true,
//   }
// );

// commentSchema.pre(/^find/, function () {
//   const query = this as mongoose.Query<any, IComment>;
//   if (!query.getOptions().includeDeleted) {
//     query.where({ isDeleted: { $ne: true } });
//   }
// });

// export const CommentModel: Model<IComment> =
//   mongoose.models.Comment || mongoose.model<IComment>("Comment", commentSchema);
