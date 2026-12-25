import { Router, Request, Response, NextFunction } from "express";
import { commentService } from "./comment.service";
import { validate } from "../../common/middlewares/validation.middleware";
import { authenticate } from "../../common/middlewares/auth.middleware";
import {
  commentIdParamsSchema,
  createCommentSchema,
  postCommentParamsSchema,
  updateCommentSchema,
} from "./comment.validation";
import {
  ICreateCommentDto,
  IPostCommentsParamDto,
  IUpdateCommentDto,
} from "./dto/comment.dto";
import { successResponse } from "../../common/responses/success.response";


const postCommentsRouter = Router({ mergeParams: true });
const commentsRouter = Router();
type ICommentIdParamDto = { id: string };


postCommentsRouter.post(
  "/",
  authenticate,
  validate({ params: postCommentParamsSchema, body: createCommentSchema }),
  async (
    req: Request<IPostCommentsParamDto & Record<string, string>, {}, ICreateCommentDto>,
    res: Response,
    next: NextFunction
  ): Promise<Response | void> => {
    try {
      const userId = (req as any).user.userId;
const comment = await commentService.createComment(
  req.params.postId,
  userId,
  {
    content: req.body.content,
    parentId:
      (req.body as ICreateCommentDto & { parentId?: string | null }).parentId ??
      null,
  }
);

      return successResponse({
        res,
        statusCode: 201,
        message: "Comment created successfully",
        data: comment,
      });
    } catch (error) {
      return next(error);
    }
  }
);

postCommentsRouter.get(
  "/",
  authenticate,
  validate({ params: postCommentParamsSchema }),
  async (
    req: Request<IPostCommentsParamDto & Record<string, string>>,
    res: Response,
    next: NextFunction
  ): Promise<Response | void> => {
    try {
      const comments = await commentService.getPostComments(req.params.postId);
      return successResponse({
        res,
        statusCode: 200,
        message: "Post comments retrieved successfully",
        data: comments,
      });
    } catch (error) {
      return next(error);
    }
  }
);


commentsRouter.get(
  "/:id",
  authenticate,
  validate({ params: commentIdParamsSchema }),
  async (
    req: Request<ICommentIdParamDto>,
    res: Response,
    next: NextFunction
  ): Promise<Response | void> => {
    try {
      const comment = await commentService.getCommentById(req.params.id);
      return successResponse({
        res,
        statusCode: 200,
        message: "Comment retrieved successfully",
        data: comment,
      });
    } catch (error) {
      return next(error);
    }
  }
);

commentsRouter.patch(
  "/:id",
  authenticate,
  validate({ params: commentIdParamsSchema, body: updateCommentSchema }),
  async (
    req: Request<ICommentIdParamDto, {}, IUpdateCommentDto>,
    res: Response,
    next: NextFunction
  ): Promise<Response | void> => {
    try {
      const userId = (req as any).user.userId;
      const updated = await commentService.updateComment(
        req.params.id,
        userId,
        req.body
      );
      return successResponse({
        res,
        statusCode: 200,
        message: "Comment updated successfully",
        data: updated,
      });
    } catch (error) {
      return next(error);
    }
  }
);

commentsRouter.delete(
  "/:id",
  authenticate,
  validate({ params: commentIdParamsSchema }),
  async (
    req: Request<ICommentIdParamDto>,
    res: Response,
    next: NextFunction
  ): Promise<Response | void> => {
    try {
      const userId = (req as any).user.userId;
      const result = await commentService.deleteComment(req.params.id, userId);
      return successResponse({
        res,
        statusCode: 200,
        message: "Comment deleted successfully",
        data: result,
      });
    } catch (error) {
      return next(error);
    }
  }
);

commentsRouter.get(
  "/:id/replies",
  authenticate,
  validate({ params: commentIdParamsSchema }),
  async (req: Request<ICommentIdParamDto>, res: Response, next: NextFunction): Promise<Response | void> => {
    try {
      const query = (res.locals.validatedQuery ?? req.query) as {
        page?: number | string;
        limit?: number | string;
      };
      const page = Number(query.page ?? 1) || 1;
      const limit = Number(query.limit ?? 10) || 10;

      const data = await commentService.getCommentReplies(req.params.id, page, limit);
      return successResponse({
        res,
        statusCode: 200,
        message: "Comment replies retrieved successfully",
        data,
      });
    } catch (error) {
      return next(error);
    }
  }
);


export { postCommentsRouter, commentsRouter };
