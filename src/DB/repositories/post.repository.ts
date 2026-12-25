import { QueryFilter, Types, UpdateQuery } from "mongoose";
import { IPost, PostModel } from "../models/post.model";

export class PostRepository {
  async create(data: Partial<IPost>): Promise<IPost> {
    return PostModel.create(data);
  }

  async findById(id: string | Types.ObjectId): Promise<IPost | null> {
    if (!Types.ObjectId.isValid(id)) return null;
    return PostModel.findById(id).populate("author", "firstName lastName email");
  }

  async findByIdRaw(id: string | Types.ObjectId): Promise<IPost | null> {
    if (!Types.ObjectId.isValid(id)) return null;
    return PostModel.findById(id);
  }

  async findAllByAuthor(authorId: string | Types.ObjectId): Promise<IPost[]> {
    return PostModel.find({ author: authorId })
      .sort({ createdAt: -1 })
      .populate("author", "firstName lastName email");
  }

  async updateById(
    id: string | Types.ObjectId,
    update: UpdateQuery<IPost>
  ): Promise<IPost | null> {
    return PostModel.findByIdAndUpdate(id, update, {
      new: true,
      runValidators: true,
    }).populate("author", "firstName lastName email");
  }

  async softDeleteById(id: string | Types.ObjectId): Promise<IPost | null> {
    return PostModel.findByIdAndUpdate(
      id,
      { $set: { isDeleted: true, deletedAt: new Date() } },
      { new: true }
    );
  }

  async findOne(filter: QueryFilter<IPost>): Promise<IPost | null> {
    return PostModel.findOne(filter);
  }

  async findFeed(page = 1, limit = 10) {
  const skip = (page - 1) * limit;
  const [items, total] = await Promise.all([
    PostModel.find({})
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate("author", "firstName lastName email"),
    PostModel.countDocuments({}),
  ]);
  return { items, total, page, limit };
}

}

export const postRepository = new PostRepository();
