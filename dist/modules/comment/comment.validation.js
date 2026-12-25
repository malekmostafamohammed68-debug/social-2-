"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.commentIdParamsSchema = exports.postCommentParamsSchema = exports.updateCommentSchema = exports.createCommentSchema = void 0;
const zod_1 = require("zod");
const mongoose_1 = require("mongoose");
const objectIdSchema = zod_1.z
    .string()
    .refine((val) => mongoose_1.Types.ObjectId.isValid(val), {
    message: "Invalid MongoDB ObjectId",
});
exports.createCommentSchema = zod_1.z.object({
    content: zod_1.z
        .string({ error: "Comment content is required" })
        .trim()
        .min(1, "Comment content cannot be empty")
        .max(2000, "Comment content must not exceed 2000 characters"),
    parentId: objectIdSchema.optional().nullable(),
});
exports.updateCommentSchema = zod_1.z.object({
    content: zod_1.z
        .string({ error: "Comment content is required" })
        .trim()
        .min(1, "Comment content cannot be empty")
        .max(2000, "Comment content must not exceed 2000 characters"),
});
exports.postCommentParamsSchema = zod_1.z.object({
    postId: objectIdSchema,
});
exports.commentIdParamsSchema = zod_1.z.object({
    id: objectIdSchema,
});
