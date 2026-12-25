"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.reactionService = exports.ReactionService = void 0;
const reaction_repository_1 = require("../../DB/repositories/reaction.repository");
const post_repository_1 = require("../../DB/repositories/post.repository");
const comment_repository_1 = require("../../DB/repositories/comment.repository");
const notification_service_1 = require("../notification/notification.service");
const app_error_1 = require("../../common/exceptions/app.error");
class ReactionService {
    toggleReaction = async (userId, targetType, targetId, type) => {
        let targetOwnerId = null;
        if (targetType === "POST") {
            const post = await post_repository_1.postRepository.findByIdRaw(targetId);
            if (!post)
                throw new app_error_1.NotFoundException("Post not found");
            targetOwnerId = String(post.author);
        }
        else {
            const comment = await comment_repository_1.commentRepository.findById(targetId);
            if (!comment)
                throw new app_error_1.NotFoundException("Comment not found");
            targetOwnerId = String(comment.author?._id ?? comment.author);
        }
        const existing = await reaction_repository_1.reactionRepository.findOne({
            userId,
            targetType,
            targetId,
        });
        if (existing && existing.type === type) {
            await reaction_repository_1.reactionRepository.deleteById(existing._id);
            return { reacted: false, type: null };
        }
        if (existing) {
            await reaction_repository_1.reactionRepository.updateType(existing._id, type);
            return { reacted: true, type };
        }
        await reaction_repository_1.reactionRepository.create({ userId, targetType, targetId, type });
        if (targetOwnerId && targetOwnerId !== String(userId)) {
            await notification_service_1.notificationService.createAlert({
                recipientId: targetOwnerId,
                senderId: userId,
                type: "NEW_COMMENT",
                targetId,
            });
        }
        return { reacted: true, type };
    };
    getSummary = async (targetType, targetId) => {
        return reaction_repository_1.reactionRepository.getSummary(targetType, targetId);
    };
}
exports.ReactionService = ReactionService;
exports.reactionService = new ReactionService();
