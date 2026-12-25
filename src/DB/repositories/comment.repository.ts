import { Types, UpdateQuery } from "mongoose";
import { CommentModel, IComment } from "../models/comment.model";

export class CommentRepository {
  async create(data: Partial<IComment>): Promise<IComment> {
    return CommentModel.create(data);
  }

  async findById(id: string | Types.ObjectId): Promise<IComment | null> {
    if (!Types.ObjectId.isValid(id)) return null;
    return CommentModel.findOne({ _id: id, isDeleted: { $ne: true } }).populate(
      "author",
      "firstName lastName email"
    );
  }

  async findAllByPost(
    postId: string | Types.ObjectId,
    page = 1,
    limit = 10
  ): Promise<{ items: IComment[]; total: number; page: number; limit: number }> {
    const filter = {
      post: new Types.ObjectId(postId),
      parent_id: null,
      isDeleted: { $ne: true },
    };
    const skip = (page - 1) * limit;
    const [items, total] = await Promise.all([
      CommentModel.find(filter)
        .sort({ createdAt: 1 })
        .skip(skip)
        .limit(limit)
        .populate("author", "firstName lastName email"),
      CommentModel.countDocuments(filter),
    ]);
    return { items, total, page, limit };
  }

  async findReplies(
    commentId: string | Types.ObjectId,
    page = 1,
    limit = 10
  ): Promise<{ items: IComment[]; total: number; page: number; limit: number }> {
    const filter = {
      parent_id: new Types.ObjectId(commentId),
      isDeleted: { $ne: true },
    };
    const skip = (page - 1) * limit;
    const [items, total] = await Promise.all([
      CommentModel.find(filter)
        .sort({ createdAt: 1 })
        .skip(skip)
        .limit(limit)
        .populate("author", "firstName lastName email"),
      CommentModel.countDocuments(filter),
    ]);
    return { items, total, page, limit };
  }

  async updateById(
    id: string | Types.ObjectId,
    update: UpdateQuery<IComment>
  ): Promise<IComment | null> {
    return CommentModel.findOneAndUpdate(
      { _id: id, isDeleted: { $ne: true } },
      update,
      { new: true, runValidators: true }
    ).populate("author", "firstName lastName email");
  }

  async softDeleteById(id: string | Types.ObjectId): Promise<IComment | null> {
    return CommentModel.findByIdAndUpdate(
      id,
      { $set: { isDeleted: true, deletedAt: new Date() } },
      { new: true }
    );
  }

  async collectDescendantIds(rootId: Types.ObjectId): Promise<Types.ObjectId[]> {
    const collected: Types.ObjectId[] = [];
    let queue: Types.ObjectId[] = [rootId];

    while (queue.length > 0) {
      const children = await CommentModel.find(
        { parent_id: { $in: queue }, isDeleted: { $ne: true } },
        { _id: 1 }
      ).lean();

      const childIds = children.map((c) => c._id as Types.ObjectId);
      if (childIds.length === 0) break;

      collected.push(...childIds);
      queue = childIds;
    }

    return collected;
  }

  async softDeleteMany(ids: Types.ObjectId[]): Promise<void> {
    if (ids.length === 0) return;
    await CommentModel.updateMany(
      { _id: { $in: ids } },
      { $set: { isDeleted: true, deletedAt: new Date() } }
    );
  }
}

export const commentRepository = new CommentRepository();







// import { Types, UpdateQuery } from "mongoose";
// import { CommentModel, IComment } from "../models/comment.model";

// export class CommentRepository {
//   async create(data: Partial<IComment>): Promise<IComment> {
//     return CommentModel.create(data);
//   }

//   async findById(id: string | Types.ObjectId): Promise<IComment | null> {
//     if (!Types.ObjectId.isValid(id)) return null;
//     return CommentModel.findById(id).populate("author", "firstName lastName email");
//   }

//   async findAllByPost(postId: string | Types.ObjectId): Promise<IComment[]> {
//     return CommentModel.find({ post: postId })
//       .sort({ createdAt: 1 })
//       .populate("author", "firstName lastName email");
//   }

//   async updateById(
//     id: string | Types.ObjectId,
//     update: UpdateQuery<IComment>
//   ): Promise<IComment | null> {
//     return CommentModel.findByIdAndUpdate(id, update, {
//       new: true,
//       runValidators: true,
//     }).populate("author", "firstName lastName email");
//   }

//   async softDeleteById(id: string | Types.ObjectId): Promise<IComment | null> {
//     return CommentModel.findByIdAndUpdate(
//       id,
//       { $set: { isDeleted: true, deletedAt: new Date() } },
//       { new: true }
//     );
//   }
// }

// export const commentRepository = new CommentRepository();
