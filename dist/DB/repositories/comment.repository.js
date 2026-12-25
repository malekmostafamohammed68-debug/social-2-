"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.commentRepository = exports.CommentRepository = void 0;
const mongoose_1 = require("mongoose");
const comment_model_1 = require("../models/comment.model");
class CommentRepository {
    async create(data) {
        return comment_model_1.CommentModel.create(data);
    }
    async findById(id) {
        if (!mongoose_1.Types.ObjectId.isValid(id))
            return null;
        return comment_model_1.CommentModel.findOne({ _id: id, isDeleted: { $ne: true } }).populate("author", "firstName lastName email");
    }
    async findAllByPost(postId, page = 1, limit = 10) {
        const filter = {
            post: new mongoose_1.Types.ObjectId(postId),
            parent_id: null,
            isDeleted: { $ne: true },
        };
        const skip = (page - 1) * limit;
        const [items, total] = await Promise.all([
            comment_model_1.CommentModel.find(filter)
                .sort({ createdAt: 1 })
                .skip(skip)
                .limit(limit)
                .populate("author", "firstName lastName email"),
            comment_model_1.CommentModel.countDocuments(filter),
        ]);
        return { items, total, page, limit };
    }
    async findReplies(commentId, page = 1, limit = 10) {
        const filter = {
            parent_id: new mongoose_1.Types.ObjectId(commentId),
            isDeleted: { $ne: true },
        };
        const skip = (page - 1) * limit;
        const [items, total] = await Promise.all([
            comment_model_1.CommentModel.find(filter)
                .sort({ createdAt: 1 })
                .skip(skip)
                .limit(limit)
                .populate("author", "firstName lastName email"),
            comment_model_1.CommentModel.countDocuments(filter),
        ]);
        return { items, total, page, limit };
    }
    async updateById(id, update) {
        return comment_model_1.CommentModel.findOneAndUpdate({ _id: id, isDeleted: { $ne: true } }, update, { new: true, runValidators: true }).populate("author", "firstName lastName email");
    }
    async softDeleteById(id) {
        return comment_model_1.CommentModel.findByIdAndUpdate(id, { $set: { isDeleted: true, deletedAt: new Date() } }, { new: true });
    }
    async collectDescendantIds(rootId) {
        const collected = [];
        let queue = [rootId];
        while (queue.length > 0) {
            const children = await comment_model_1.CommentModel.find({ parent_id: { $in: queue }, isDeleted: { $ne: true } }, { _id: 1 }).lean();
            const childIds = children.map((c) => c._id);
            if (childIds.length === 0)
                break;
            collected.push(...childIds);
            queue = childIds;
        }
        return collected;
    }
    async softDeleteMany(ids) {
        if (ids.length === 0)
            return;
        await comment_model_1.CommentModel.updateMany({ _id: { $in: ids } }, { $set: { isDeleted: true, deletedAt: new Date() } });
    }
}
exports.CommentRepository = CommentRepository;
exports.commentRepository = new CommentRepository();
