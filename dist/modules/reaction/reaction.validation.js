"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.reactionSummaryQuerySchema = exports.toggleReactionSchema = void 0;
const zod_1 = require("zod");
const objectIdSchema = zod_1.z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid MongoDB ObjectId");
exports.toggleReactionSchema = zod_1.z.object({
    targetType: zod_1.z.enum(["POST", "COMMENT"]),
    targetId: objectIdSchema,
    type: zod_1.z.enum(["LIKE", "LOVE", "HAHA", "SAD", "ANGRY"]).default("LIKE"),
});
exports.reactionSummaryQuerySchema = zod_1.z.object({
    targetType: zod_1.z.enum(["POST", "COMMENT"]),
    targetId: objectIdSchema,
});
