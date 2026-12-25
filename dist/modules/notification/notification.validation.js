"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.listNotificationsQuerySchema = exports.notificationIdParamSchema = void 0;
const zod_1 = require("zod");
exports.notificationIdParamSchema = zod_1.z.object({
    id: zod_1.z.string().trim().min(1, "Notification ID is required"),
});
exports.listNotificationsQuerySchema = zod_1.z.object({
    page: zod_1.z.coerce.number().int().min(1).default(1),
    limit: zod_1.z.coerce.number().int().min(1).max(100).default(20),
});
