"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.commentsRouter = exports.postCommentsRouter = void 0;
const express_1 = require("express");
const comment_service_1 = require("./comment.service");
const validation_middleware_1 = require("../../common/middlewares/validation.middleware");
const auth_middleware_1 = require("../../common/middlewares/auth.middleware");
const comment_validation_1 = require("./comment.validation");
const success_response_1 = require("../../common/responses/success.response");
const postCommentsRouter = (0, express_1.Router)({ mergeParams: true });
exports.postCommentsRouter = postCommentsRouter;
const commentsRouter = (0, express_1.Router)();
exports.commentsRouter = commentsRouter;
postCommentsRouter.post("/", auth_middleware_1.authenticate, (0, validation_middleware_1.validate)({ params: comment_validation_1.postCommentParamsSchema, body: comment_validation_1.createCommentSchema }), async (req, res, next) => {
    try {
        const userId = req.user.userId;
        const comment = await comment_service_1.commentService.createComment(req.params.postId, userId, {
            content: req.body.content,
            parentId: req.body.parentId ??
                null,
        });
        return (0, success_response_1.successResponse)({
            res,
            statusCode: 201,
            message: "Comment created successfully",
            data: comment,
        });
    }
    catch (error) {
        return next(error);
    }
});
postCommentsRouter.get("/", auth_middleware_1.authenticate, (0, validation_middleware_1.validate)({ params: comment_validation_1.postCommentParamsSchema }), async (req, res, next) => {
    try {
        const comments = await comment_service_1.commentService.getPostComments(req.params.postId);
        return (0, success_response_1.successResponse)({
            res,
            statusCode: 200,
            message: "Post comments retrieved successfully",
            data: comments,
        });
    }
    catch (error) {
        return next(error);
    }
});
commentsRouter.get("/:id", auth_middleware_1.authenticate, (0, validation_middleware_1.validate)({ params: comment_validation_1.commentIdParamsSchema }), async (req, res, next) => {
    try {
        const comment = await comment_service_1.commentService.getCommentById(req.params.id);
        return (0, success_response_1.successResponse)({
            res,
            statusCode: 200,
            message: "Comment retrieved successfully",
            data: comment,
        });
    }
    catch (error) {
        return next(error);
    }
});
commentsRouter.patch("/:id", auth_middleware_1.authenticate, (0, validation_middleware_1.validate)({ params: comment_validation_1.commentIdParamsSchema, body: comment_validation_1.updateCommentSchema }), async (req, res, next) => {
    try {
        const userId = req.user.userId;
        const updated = await comment_service_1.commentService.updateComment(req.params.id, userId, req.body);
        return (0, success_response_1.successResponse)({
            res,
            statusCode: 200,
            message: "Comment updated successfully",
            data: updated,
        });
    }
    catch (error) {
        return next(error);
    }
});
commentsRouter.delete("/:id", auth_middleware_1.authenticate, (0, validation_middleware_1.validate)({ params: comment_validation_1.commentIdParamsSchema }), async (req, res, next) => {
    try {
        const userId = req.user.userId;
        const result = await comment_service_1.commentService.deleteComment(req.params.id, userId);
        return (0, success_response_1.successResponse)({
            res,
            statusCode: 200,
            message: "Comment deleted successfully",
            data: result,
        });
    }
    catch (error) {
        return next(error);
    }
});
commentsRouter.get("/:id/replies", auth_middleware_1.authenticate, (0, validation_middleware_1.validate)({ params: comment_validation_1.commentIdParamsSchema }), async (req, res, next) => {
    try {
        const query = (res.locals.validatedQuery ?? req.query);
        const page = Number(query.page ?? 1) || 1;
        const limit = Number(query.limit ?? 10) || 10;
        const data = await comment_service_1.commentService.getCommentReplies(req.params.id, page, limit);
        return (0, success_response_1.successResponse)({
            res,
            statusCode: 200,
            message: "Comment replies retrieved successfully",
            data,
        });
    }
    catch (error) {
        return next(error);
    }
});
