"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.postIdParamSchema = exports.updatePostSchema = exports.createPostSchema = void 0;
const zod_1 = require("zod");
const mongoose_1 = require("mongoose");
const objectIdSchema = zod_1.z
    .string()
    .refine((val) => mongoose_1.Types.ObjectId.isValid(val), {
    message: "Invalid MongoDB ObjectId",
});
exports.createPostSchema = zod_1.z.object({
    content: zod_1.z
        .string({ error: "Post content is required" })
        .trim()
        .min(1, "Post content cannot be empty")
        .max(5000, "Post content must not exceed 5000 characters"),
});
exports.updatePostSchema = zod_1.z.object({
    content: zod_1.z
        .string({ error: "Post content is required" })
        .trim()
        .min(1, "Post content cannot be empty")
        .max(5000, "Post content must not exceed 5000 characters"),
});
exports.postIdParamSchema = zod_1.z.object({
    id: objectIdSchema,
});
