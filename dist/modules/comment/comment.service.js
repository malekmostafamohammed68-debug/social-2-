"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.commentService = exports.CommentService = void 0;
const mongoose_1 = require("mongoose");
const comment_repository_1 = require("../../DB/repositories/comment.repository");
const post_repository_1 = require("../../DB/repositories/post.repository");
const notification_repository_1 = require("../../DB/repositories/notification.repository");
const app_error_1 = require("../../common/exceptions/app.error");
const notification_service_1 = require("../notification/notification.service");
class CommentService {
    createComment = async (postId, userId, data) => {
        const post = await post_repository_1.postRepository.findByIdRaw(postId);
        if (!post) {
            throw new app_error_1.NotFoundException("Post not found");
        }
        let parentComment = null;
        if (data.parentId) {
            parentComment = await comment_repository_1.commentRepository.findById(data.parentId);
            const parentPostId = String(parentComment?.post?._id ?? parentComment?.post ?? "");
            if (!parentComment || parentPostId !== String(post._id)) {
                throw new app_error_1.BadRequestException("Parent comment not found on this post");
            }
        }
        const comment = await comment_repository_1.commentRepository.create({
            content: data.content,
            post: post._id,
            author: new mongoose_1.Types.ObjectId(userId),
            parent_id: parentComment
                ? parentComment._id
                : null,
        });
        const rawRecipient = parentComment ? parentComment.author : post.author;
        const recipientId = String(rawRecipient?._id ?? rawRecipient);
        if (recipientId !== String(userId)) {
            await notification_service_1.notificationService.createAlert({
                recipientId,
                senderId: userId,
                type: "NEW_COMMENT",
                targetId: String(comment._id),
            });
        }
        return comment_repository_1.commentRepository.findById(comment._id);
    };
    getPostComments = async (postId, page = 1, limit = 10) => {
        const post = await post_repository_1.postRepository.findByIdRaw(postId);
        if (!post) {
            throw new app_error_1.NotFoundException("Post not found");
        }
        return comment_repository_1.commentRepository.findAllByPost(postId, page, limit);
    };
    getCommentReplies = async (commentId, page = 1, limit = 10) => {
        const comment = await comment_repository_1.commentRepository.findById(commentId);
        if (!comment) {
            throw new app_error_1.NotFoundException("Comment not found");
        }
        return comment_repository_1.commentRepository.findReplies(commentId, page, limit);
    };
    getCommentById = async (commentId) => {
        const comment = await comment_repository_1.commentRepository.findById(commentId);
        if (!comment) {
            throw new app_error_1.NotFoundException("Comment not found");
        }
        return comment;
    };
    updateComment = async (commentId, userId, data) => {
        const comment = await comment_repository_1.commentRepository.findById(commentId);
        if (!comment) {
            throw new app_error_1.NotFoundException("Comment not found");
        }
        const commentAuthorId = String(comment.author?._id ?? comment.author);
        if (commentAuthorId !== String(userId)) {
            throw new app_error_1.ForbiddenException("You are not allowed to update this comment");
        }
        return comment_repository_1.commentRepository.updateById(commentId, {
            $set: { content: data.content },
        });
    };
    deleteComment = async (commentId, userId) => {
        const comment = await comment_repository_1.commentRepository.findById(commentId);
        if (!comment) {
            throw new app_error_1.NotFoundException("Comment not found");
        }
        const post = await post_repository_1.postRepository.findByIdRaw(String(comment.post));
        const commentAuthorId = String(comment.author?._id ?? comment.author);
        const postOwnerId = post ? String(post.author) : "";
        const isCommentOwner = commentAuthorId === String(userId);
        const isPostOwner = postOwnerId === String(userId);
        if (!isCommentOwner && !isPostOwner) {
            throw new app_error_1.ForbiddenException("Only the comment owner or the post owner can delete this comment");
        }
        const rootId = comment._id;
        const descendantIds = await comment_repository_1.commentRepository.collectDescendantIds(rootId);
        const allIds = [rootId, ...descendantIds];
        await comment_repository_1.commentRepository.softDeleteMany(allIds);
        await notification_repository_1.notificationRepository.deleteByTargets(allIds);
        return {
            deletedCommentId: commentId,
            deletedCount: allIds.length,
        };
    };
}
exports.CommentService = CommentService;
exports.commentService = new CommentService();
