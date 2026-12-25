import { Types } from "mongoose";
import { commentRepository } from "../../DB/repositories/comment.repository";
import { postRepository } from "../../DB/repositories/post.repository";
import { notificationRepository } from "../../DB/repositories/notification.repository";
import {
  BadRequestException,
  ForbiddenException,
  NotFoundException,
} from "../../common/exceptions/app.error";
import { notificationService } from "../notification/notification.service";
import { ICreateCommentDto, IUpdateCommentDto } from "./dto/comment.dto";

export class CommentService {
  createComment = async (
    postId: string,
    userId: string,
    data: ICreateCommentDto & { parentId?: string | null }
  ) => {
    const post = await postRepository.findByIdRaw(postId);
    if (!post) {
      throw new NotFoundException("Post not found");
    }

    let parentComment = null;
    if (data.parentId) {
      parentComment = await commentRepository.findById(data.parentId);
      const parentPostId = String(
        (parentComment?.post as any)?._id ?? parentComment?.post ?? ""
      );
      if (!parentComment || parentPostId !== String(post._id)) {
        throw new BadRequestException("Parent comment not found on this post");
      }
    }

    const comment = await commentRepository.create({
      content: data.content,
      post: post._id as Types.ObjectId,
      author: new Types.ObjectId(userId),
      parent_id: parentComment
        ? (parentComment._id as Types.ObjectId)
        : null,
    } as Parameters<typeof commentRepository.create>[0]);

    const rawRecipient = parentComment ? parentComment.author : post.author;
    const recipientId = String((rawRecipient as any)?._id ?? rawRecipient);

    if (recipientId !== String(userId)) {
      await notificationService.createAlert({
        recipientId,
        senderId: userId,
        type: "NEW_COMMENT",
        targetId: String(comment._id),
      });
    }

    return commentRepository.findById(comment._id);
  };

  getPostComments = async (postId: string, page = 1, limit = 10) => {
    const post = await postRepository.findByIdRaw(postId);
    if (!post) {
      throw new NotFoundException("Post not found");
    }
    return commentRepository.findAllByPost(postId, page, limit);
  };

  getCommentReplies = async (commentId: string, page = 1, limit = 10) => {
    const comment = await commentRepository.findById(commentId);
    if (!comment) {
      throw new NotFoundException("Comment not found");
    }
    return commentRepository.findReplies(commentId, page, limit);
  };

  getCommentById = async (commentId: string) => {
    const comment = await commentRepository.findById(commentId);
    if (!comment) {
      throw new NotFoundException("Comment not found");
    }
    return comment;
  };

  updateComment = async (
    commentId: string,
    userId: string,
    data: IUpdateCommentDto
  ) => {
    const comment = await commentRepository.findById(commentId);
    if (!comment) {
      throw new NotFoundException("Comment not found");
    }

    const commentAuthorId = String(
      (comment.author as any)?._id ?? comment.author
    );
    if (commentAuthorId !== String(userId)) {
      throw new ForbiddenException("You are not allowed to update this comment");
    }

    return commentRepository.updateById(commentId, {
      $set: { content: data.content },
    });
  };

  deleteComment = async (commentId: string, userId: string) => {
    const comment = await commentRepository.findById(commentId);
    if (!comment) {
      throw new NotFoundException("Comment not found");
    }

    const post = await postRepository.findByIdRaw(String(comment.post));
    const commentAuthorId = String(
      (comment.author as any)?._id ?? comment.author
    );
    const postOwnerId = post ? String(post.author) : "";

    const isCommentOwner = commentAuthorId === String(userId);
    const isPostOwner = postOwnerId === String(userId);

    if (!isCommentOwner && !isPostOwner) {
      throw new ForbiddenException(
        "Only the comment owner or the post owner can delete this comment"
      );
    }

    const rootId = comment._id as Types.ObjectId;
    const descendantIds = await commentRepository.collectDescendantIds(rootId);
    const allIds = [rootId, ...descendantIds];

    await commentRepository.softDeleteMany(allIds);
    await notificationRepository.deleteByTargets(allIds);

    return {
      deletedCommentId: commentId,
      deletedCount: allIds.length,
    };
  };
}

export const commentService = new CommentService();

























