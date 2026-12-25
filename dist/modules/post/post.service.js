"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.postService = exports.PostService = void 0;
const post_repository_1 = require("../../DB/repositories/post.repository");
const app_error_1 = require("../../common/exceptions/app.error");
class PostService {
    createPost = async (userId, data) => {
        const post = await post_repository_1.postRepository.create({
            content: data.content,
            author: userId,
        });
        return post_repository_1.postRepository.findById(post._id);
    };
    getMyPosts = async (userId) => {
        return post_repository_1.postRepository.findAllByAuthor(userId);
    };
    getPostById = async (postId) => {
        const post = await post_repository_1.postRepository.findById(postId);
        if (!post) {
            throw new app_error_1.NotFoundException("Post not found");
        }
        return post;
    };
    updatePost = async (postId, userId, data) => {
        const post = await post_repository_1.postRepository.findByIdRaw(postId);
        if (!post) {
            throw new app_error_1.NotFoundException("Post not found");
        }
        if (post.author.toString() !== userId) {
            throw new app_error_1.ForbiddenException("You are not allowed to update this post");
        }
        return post_repository_1.postRepository.updateById(postId, {
            $set: { content: data.content },
        });
    };
    deletePost = async (postId, userId) => {
        const post = await post_repository_1.postRepository.findByIdRaw(postId);
        if (!post) {
            throw new app_error_1.NotFoundException("Post not found");
        }
        if (post.author.toString() !== userId) {
            throw new app_error_1.ForbiddenException("You are not allowed to delete this post");
        }
        await post_repository_1.postRepository.softDeleteById(postId);
        return { deletedPostId: postId };
    };
    getFeed = async (page, limit) => {
        return post_repository_1.postRepository.findFeed(page, limit);
    };
}
exports.PostService = PostService;
exports.postService = new PostService();
