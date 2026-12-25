import { z } from "zod";
import { Types } from "mongoose";
import { IGqlContext, requireAuth } from "../context";
import { PostModel } from "../../DB/models/post.model";

const createPostGqlSchema = z.object({
  content: z.string().trim().min(1, "Content is required").max(5000),
});

export const postQueries = {
  posts: async (_parent: unknown, _args: unknown, ctx: IGqlContext) => {
    requireAuth(ctx);
    return PostModel.find({ isDeleted: { $ne: true } })
      .sort({ createdAt: -1 })
      .populate("author", "firstName lastName email")
      .lean();
  },
  post: async (_parent: unknown, args: { id: string }, ctx: IGqlContext) => {
    requireAuth(ctx);
    if (!Types.ObjectId.isValid(args.id)) {
      throw new Error("Invalid Post ID");
    }
    const post = await PostModel.findOne({ _id: args.id, isDeleted: { $ne: true } })
      .populate("author", "firstName lastName email")
      .lean();
    if (!post) throw new Error("Post not found");
    return post;
  },
};

export const postMutations = {
  createPost: async (
    _parent: unknown,
    args: { content: string },
    ctx: IGqlContext
  ) => {
    const authUser = requireAuth(ctx);
    const parsed = createPostGqlSchema.safeParse(args);
    if (!parsed.success) {
      throw new Error(parsed.error.issues[0]?.message || "Validation error");
    }

    const created = await PostModel.create({
      content: parsed.data.content,
      author: new Types.ObjectId(authUser.userId),
    });

    return PostModel.findById(created._id)
      .populate("author", "firstName lastName email")
      .lean();
  },
};
