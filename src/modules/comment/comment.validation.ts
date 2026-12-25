import { z } from "zod";
import { Types } from "mongoose";

const objectIdSchema = z
  .string()
  .refine((val) => Types.ObjectId.isValid(val), {
    message: "Invalid MongoDB ObjectId",
  });

export const createCommentSchema = z.object({
  content: z
    .string({ error: "Comment content is required" })
    .trim()
    .min(1, "Comment content cannot be empty")
    .max(2000, "Comment content must not exceed 2000 characters"),
  parentId: objectIdSchema.optional().nullable(),
});

export const updateCommentSchema = z.object({
  content: z
    .string({ error: "Comment content is required" })
    .trim()
    .min(1, "Comment content cannot be empty")
    .max(2000, "Comment content must not exceed 2000 characters"),
});

export const postCommentParamsSchema = z.object({
  postId: objectIdSchema,
});

export const commentIdParamsSchema = z.object({
  id: objectIdSchema,
});













