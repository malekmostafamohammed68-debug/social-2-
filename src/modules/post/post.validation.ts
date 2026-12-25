import { z } from "zod";
import { Types } from "mongoose";

const objectIdSchema = z
  .string()
  .refine((val) => Types.ObjectId.isValid(val), {
    message: "Invalid MongoDB ObjectId",
  });

export const createPostSchema = z.object({
  content: z
    .string({ error: "Post content is required" })
    .trim()
    .min(1, "Post content cannot be empty")
    .max(5000, "Post content must not exceed 5000 characters"),
});

export const updatePostSchema = z.object({
  content: z
    .string({ error: "Post content is required" })
    .trim()
    .min(1, "Post content cannot be empty")
    .max(5000, "Post content must not exceed 5000 characters"),
});

export const postIdParamSchema = z.object({
  id: objectIdSchema,
});
