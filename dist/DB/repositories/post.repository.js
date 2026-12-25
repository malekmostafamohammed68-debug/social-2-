"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.postRepository = exports.PostRepository = void 0;
const mongoose_1 = require("mongoose");
const post_model_1 = require("../models/post.model");
class PostRepository {
    async create(data) {
        return post_model_1.PostModel.create(data);
    }
    async findById(id) {
        if (!mongoose_1.Types.ObjectId.isValid(id))
            return null;
        return post_model_1.PostModel.findById(id).populate("author", "firstName lastName email");
    }
    async findByIdRaw(id) {
        if (!mongoose_1.Types.ObjectId.isValid(id))
            return null;
        return post_model_1.PostModel.findById(id);
    }
    async findAllByAuthor(authorId) {
        return post_model_1.PostModel.find({ author: authorId })
            .sort({ createdAt: -1 })
            .populate("author", "firstName lastName email");
    }
    async updateById(id, update) {
        return post_model_1.PostModel.findByIdAndUpdate(id, update, {
            new: true,
            runValidators: true,
        }).populate("author", "firstName lastName email");
    }
    async softDeleteById(id) {
        return post_model_1.PostModel.findByIdAndUpdate(id, { $set: { isDeleted: true, deletedAt: new Date() } }, { new: true });
    }
    async findOne(filter) {
        return post_model_1.PostModel.findOne(filter);
    }
    async findFeed(page = 1, limit = 10) {
        const skip = (page - 1) * limit;
        const [items, total] = await Promise.all([
            post_model_1.PostModel.find({})
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .populate("author", "firstName lastName email"),
            post_model_1.PostModel.countDocuments({}),
        ]);
        return { items, total, page, limit };
    }
}
exports.PostRepository = PostRepository;
exports.postRepository = new PostRepository();
