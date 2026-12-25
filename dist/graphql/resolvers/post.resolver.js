"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.postMutations = exports.postQueries = void 0;
const zod_1 = require("zod");
const mongoose_1 = require("mongoose");
const context_1 = require("../context");
const post_model_1 = require("../../DB/models/post.model");
const createPostGqlSchema = zod_1.z.object({
    content: zod_1.z.string().trim().min(1, "Content is required").max(5000),
});
exports.postQueries = {
    posts: async (_parent, _args, ctx) => {
        (0, context_1.requireAuth)(ctx);
        return post_model_1.PostModel.find({ isDeleted: { $ne: true } })
            .sort({ createdAt: -1 })
            .populate("author", "firstName lastName email")
            .lean();
    },
    post: async (_parent, args, ctx) => {
        (0, context_1.requireAuth)(ctx);
        if (!mongoose_1.Types.ObjectId.isValid(args.id)) {
            throw new Error("Invalid Post ID");
        }
        const post = await post_model_1.PostModel.findOne({ _id: args.id, isDeleted: { $ne: true } })
            .populate("author", "firstName lastName email")
            .lean();
        if (!post)
            throw new Error("Post not found");
        return post;
    },
};
exports.postMutations = {
    createPost: async (_parent, args, ctx) => {
        const authUser = (0, context_1.requireAuth)(ctx);
        const parsed = createPostGqlSchema.safeParse(args);
        if (!parsed.success) {
            throw new Error(parsed.error.issues[0]?.message || "Validation error");
        }
        const created = await post_model_1.PostModel.create({
            content: parsed.data.content,
            author: new mongoose_1.Types.ObjectId(authUser.userId),
        });
        return post_model_1.PostModel.findById(created._id)
            .populate("author", "firstName lastName email")
            .lean();
    },
};
