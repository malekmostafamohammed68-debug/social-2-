"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.postRouter = void 0;
const express_1 = require("express");
const post_service_1 = require("./post.service");
const validation_middleware_1 = require("../../common/middlewares/validation.middleware");
const auth_middleware_1 = require("../../common/middlewares/auth.middleware");
const post_validation_1 = require("./post.validation");
const success_response_1 = require("../../common/responses/success.response");
const router = (0, express_1.Router)();
exports.postRouter = router;
router.post("/", auth_middleware_1.authenticate, (0, validation_middleware_1.validate)({ body: post_validation_1.createPostSchema }), async (req, res, next) => {
    try {
        const userId = req.user.userId;
        const post = await post_service_1.postService.createPost(userId, req.body);
        return (0, success_response_1.successResponse)({
            res,
            statusCode: 201,
            message: "Post created successfully",
            data: post,
        });
    }
    catch (error) {
        return next(error);
    }
});
router.get("/", auth_middleware_1.authenticate, async (req, res, next) => {
    try {
        const userId = req.user.userId;
        const posts = await post_service_1.postService.getMyPosts(userId);
        return (0, success_response_1.successResponse)({
            res,
            statusCode: 200,
            message: "User posts retrieved successfully",
            data: posts,
        });
    }
    catch (error) {
        return next(error);
    }
});
router.get("/feed", auth_middleware_1.authenticate, async (req, res, next) => {
    try {
        const query = (res.locals.validatedQuery ?? req.query);
        const page = Number(query.page ?? 1) || 1;
        const limit = Number(query.limit ?? 10) || 10;
        const posts = await post_service_1.postService.getFeed(page, limit);
        return (0, success_response_1.successResponse)({
            res,
            statusCode: 200,
            message: "Feed retrieved successfully",
            data: posts,
        });
    }
    catch (error) {
        return next(error);
    }
});
router.get("/:id", auth_middleware_1.authenticate, (0, validation_middleware_1.validate)({ params: post_validation_1.postIdParamSchema }), async (req, res, next) => {
    try {
        const post = await post_service_1.postService.getPostById(req.params.id);
        return (0, success_response_1.successResponse)({
            res,
            statusCode: 200,
            message: "Post retrieved successfully",
            data: post,
        });
    }
    catch (error) {
        return next(error);
    }
});
router.patch("/:id", auth_middleware_1.authenticate, (0, validation_middleware_1.validate)({ params: post_validation_1.postIdParamSchema, body: post_validation_1.updatePostSchema }), async (req, res, next) => {
    try {
        const userId = req.user.userId;
        const updated = await post_service_1.postService.updatePost(req.params.id, userId, req.body);
        return (0, success_response_1.successResponse)({
            res,
            statusCode: 200,
            message: "Post updated successfully",
            data: updated,
        });
    }
    catch (error) {
        return next(error);
    }
});
router.delete("/:id", auth_middleware_1.authenticate, (0, validation_middleware_1.validate)({ params: post_validation_1.postIdParamSchema }), async (req, res, next) => {
    try {
        const userId = req.user.userId;
        const result = await post_service_1.postService.deletePost(req.params.id, userId);
        return (0, success_response_1.successResponse)({
            res,
            statusCode: 200,
            message: "Post deleted successfully",
            data: result,
        });
    }
    catch (error) {
        return next(error);
    }
});
