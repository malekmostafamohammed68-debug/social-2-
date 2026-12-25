"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.reactionRouter = void 0;
const express_1 = require("express");
const auth_middleware_1 = require("../../common/middlewares/auth.middleware");
const validation_middleware_1 = require("../../common/middlewares/validation.middleware");
const success_response_1 = require("../../common/responses/success.response");
const reaction_service_1 = require("./reaction.service");
const reaction_validation_1 = require("./reaction.validation");
const router = (0, express_1.Router)();
exports.reactionRouter = router;
router.post("/toggle", auth_middleware_1.authenticate, (0, validation_middleware_1.validate)({ body: reaction_validation_1.toggleReactionSchema }), async (req, res, next) => {
    try {
        const userId = req.user.userId;
        const { targetType, targetId, type } = req.body;
        const data = await reaction_service_1.reactionService.toggleReaction(userId, targetType, targetId, type);
        return (0, success_response_1.successResponse)({
            res,
            statusCode: 200,
            message: "Reaction toggled successfully",
            data,
        });
    }
    catch (error) {
        return next(error);
    }
});
router.get("/summary", auth_middleware_1.authenticate, (0, validation_middleware_1.validate)({ query: reaction_validation_1.reactionSummaryQuerySchema }), async (req, res, next) => {
    try {
        const query = (res.locals.validatedQuery ?? req.query);
        const data = await reaction_service_1.reactionService.getSummary(query.targetType, query.targetId);
        return (0, success_response_1.successResponse)({
            res,
            statusCode: 200,
            message: "Reaction summary retrieved successfully",
            data,
        });
    }
    catch (error) {
        return next(error);
    }
});
