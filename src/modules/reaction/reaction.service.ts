import { reactionRepository } from "../../DB/repositories/reaction.repository";
import { postRepository } from "../../DB/repositories/post.repository";
import { commentRepository } from "../../DB/repositories/comment.repository";
import { notificationService } from "../notification/notification.service";
import { NotFoundException } from "../../common/exceptions/app.error";
import { ReactionTargetType, ReactionType } from "../../DB/models/reaction.model";

export class ReactionService {
  toggleReaction = async (
    userId: string,
    targetType: ReactionTargetType,
    targetId: string,
    type: ReactionType
  ) => {
    let targetOwnerId: string | null = null;

    if (targetType === "POST") {
      const post = await postRepository.findByIdRaw(targetId);
      if (!post) throw new NotFoundException("Post not found");
      targetOwnerId = String(post.author);
    } else {
      const comment = await commentRepository.findById(targetId);
      if (!comment) throw new NotFoundException("Comment not found");
      targetOwnerId = String((comment.author as any)?._id ?? comment.author);
    }

    const existing = await reactionRepository.findOne({
      userId,
      targetType,
      targetId,
    });

    if (existing && existing.type === type) {
      await reactionRepository.deleteById(existing._id);
      return { reacted: false, type: null };
    }

    if (existing) {
      await reactionRepository.updateType(existing._id, type);
      return { reacted: true, type };
    }

    await reactionRepository.create({ userId, targetType, targetId, type });

    if (targetOwnerId && targetOwnerId !== String(userId)) {
      await notificationService.createAlert({
        recipientId: targetOwnerId,
        senderId: userId,
        type: "NEW_COMMENT",
        targetId,
      });
    }

    return { reacted: true, type };
  };

  getSummary = async (targetType: ReactionTargetType, targetId: string) => {
    return reactionRepository.getSummary(targetType, targetId);
  };
}

export const reactionService = new ReactionService();
