import { Router, Request, Response, NextFunction } from "express";
import { authenticate } from "../../common/middlewares/auth.middleware";
import { validate } from "../../common/middlewares/validation.middleware";
import { successResponse } from "../../common/responses/success.response";
import { reactionService } from "./reaction.service";
import {
  reactionSummaryQuerySchema,
  toggleReactionSchema,
} from "./reaction.validation";

const router = Router();

// Toggle Reaction (POST / COMMENT)
router.post(
  "/toggle",
  authenticate,
  validate({ body: toggleReactionSchema }),
  async (req: Request, res: Response, next: NextFunction): Promise<Response | void> => {
    try {
      const userId = (req as any).user.userId;
      const { targetType, targetId, type } = req.body;
      const data = await reactionService.toggleReaction(userId, targetType, targetId, type);
      return successResponse({
        res,
        statusCode: 200,
        message: "Reaction toggled successfully",
        data,
      });
    } catch (error) {
      return next(error);
    }
  }
);


router.get(
  "/summary",
  authenticate,
  validate({ query: reactionSummaryQuerySchema }),
  async (req: Request, res: Response, next: NextFunction): Promise<Response | void> => {
    try {
      const query = (res.locals.validatedQuery ?? req.query) as {
        targetType: "POST" | "COMMENT";
        targetId: string;
      };
      const data = await reactionService.getSummary(query.targetType, query.targetId);
      return successResponse({
        res,
        statusCode: 200,
        message: "Reaction summary retrieved successfully",
        data,
      });
    } catch (error) {
      return next(error);
    }
  }
);

export { router as reactionRouter };
