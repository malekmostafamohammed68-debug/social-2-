import { z } from "zod";

const objectIdSchema = z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid MongoDB ObjectId");

export const toggleReactionSchema = z.object({
  targetType: z.enum(["POST", "COMMENT"]),
  targetId: objectIdSchema,
  type: z.enum(["LIKE", "LOVE", "HAHA", "SAD", "ANGRY"]).default("LIKE"),
});

export const reactionSummaryQuerySchema = z.object({
  targetType: z.enum(["POST", "COMMENT"]),
  targetId: objectIdSchema,
});
