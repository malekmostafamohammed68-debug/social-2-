import { Router, Request, Response, NextFunction } from "express";
import { postService } from "./post.service";
import { validate } from "../../common/middlewares/validation.middleware";
import { authenticate } from "../../common/middlewares/auth.middleware";
import {
  createPostSchema,
  postIdParamSchema,
  updatePostSchema,
} from "./post.validation";
import { ICreatePostDto, IPostIdParamDto, IUpdatePostDto } from "./dto/post.dto";
import { successResponse } from "../../common/responses/success.response";

const router = Router();

// 1. Create Post
router.post(
  "/",
  authenticate,
  validate({ body: createPostSchema }),
  async (
    req: Request<{}, {}, ICreatePostDto>,
    res: Response,
    next: NextFunction
  ): Promise<Response | void> => {
    try {
      const userId = (req as any).user.userId;
      const post = await postService.createPost(userId, req.body);
      return successResponse({
        res,
        statusCode: 201,
        message: "Post created successfully",
        data: post,
      });
    } catch (error) {
      return next(error);
    }
  }
);

// 2. Get All Posts (Logged-in User)
router.get(
  "/",
  authenticate,
  async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<Response | void> => {
    try {
      const userId = (req as any).user.userId;
      const posts = await postService.getMyPosts(userId);
      return successResponse({
        res,
        statusCode: 200,
        message: "User posts retrieved successfully",
        data: posts,
      });
    } catch (error) {
      return next(error);
    }
  }
);

// 3. Feed (لازم يفضل قبل /:id)
router.get(
  "/feed",
  authenticate,
  async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<Response | void> => {
    try {
      const query = (res.locals.validatedQuery ?? req.query) as {
        page?: number | string;
        limit?: number | string;
      };
      const page = Number(query.page ?? 1) || 1;
      const limit = Number(query.limit ?? 10) || 10;

      const posts = await postService.getFeed(page, limit);
      return successResponse({
        res,
        statusCode: 200,
        message: "Feed retrieved successfully",
        data: posts,
      });
    } catch (error) {
      return next(error);
    }
  }
);

// 4. Get Single Post
router.get(
  "/:id",
  authenticate,
  validate({ params: postIdParamSchema }),
  async (
    req: Request<IPostIdParamDto>,
    res: Response,
    next: NextFunction
  ): Promise<Response | void> => {
    try {
      const post = await postService.getPostById(req.params.id);
      return successResponse({
        res,
        statusCode: 200,
        message: "Post retrieved successfully",
        data: post,
      });
    } catch (error) {
      return next(error);
    }
  }
);

// 5. Update Post
router.patch(
  "/:id",
  authenticate,
  validate({ params: postIdParamSchema, body: updatePostSchema }),
  async (
    req: Request<IPostIdParamDto, {}, IUpdatePostDto>,
    res: Response,
    next: NextFunction
  ): Promise<Response | void> => {
    try {
      const userId = (req as any).user.userId;
      const updated = await postService.updatePost(
        req.params.id,
        userId,
        req.body
      );
      return successResponse({
        res,
        statusCode: 200,
        message: "Post updated successfully",
        data: updated,
      });
    } catch (error) {
      return next(error);
    }
  }
);

// 6. Delete Post
router.delete(
  "/:id",
  authenticate,
  validate({ params: postIdParamSchema }),
  async (
    req: Request<IPostIdParamDto>,
    res: Response,
    next: NextFunction
  ): Promise<Response | void> => {
    try {
      const userId = (req as any).user.userId;
      const result = await postService.deletePost(req.params.id, userId);
      return successResponse({
        res,
        statusCode: 200,
        message: "Post deleted successfully",
        data: result,
      });
    } catch (error) {
      return next(error);
    }
  }
);

export { router as postRouter };
