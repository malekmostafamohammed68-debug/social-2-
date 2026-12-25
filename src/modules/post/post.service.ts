import { postRepository } from "../../DB/repositories/post.repository";
import {
  ForbiddenException,
  NotFoundException,
} from "../../common/exceptions/app.error";
import { ICreatePostDto, IUpdatePostDto } from "./dto/post.dto";

export class PostService {
  createPost = async (userId: string, data: ICreatePostDto) => {
    const post = await postRepository.create({
      content: data.content,
      author: userId as any,
    });

    return postRepository.findById(post._id);
  };

  getMyPosts = async (userId: string) => {
    return postRepository.findAllByAuthor(userId);
  };

  getPostById = async (postId: string) => {
    const post = await postRepository.findById(postId);
    if (!post) {
      throw new NotFoundException("Post not found");
    }
    return post;
  };

  updatePost = async (postId: string, userId: string, data: IUpdatePostDto) => {
    const post = await postRepository.findByIdRaw(postId);
    if (!post) {
      throw new NotFoundException("Post not found");
    }

    if (post.author.toString() !== userId) {
      throw new ForbiddenException("You are not allowed to update this post");
    }

    return postRepository.updateById(postId, {
      $set: { content: data.content },
    });
  };

  deletePost = async (postId: string, userId: string) => {
    const post = await postRepository.findByIdRaw(postId);
    if (!post) {
      throw new NotFoundException("Post not found");
    }

    if (post.author.toString() !== userId) {
      throw new ForbiddenException("You are not allowed to delete this post");
    }

    await postRepository.softDeleteById(postId);
    return { deletedPostId: postId };
  };

  getFeed = async (page: number, limit: number) => {
  return postRepository.findFeed(page, limit);
};

}

export const postService = new PostService();
