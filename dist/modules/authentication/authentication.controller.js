"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_middleware_1 = require("../../common/middlewares/auth.middleware");
const validation_middleware_1 = require("../../common/middlewares/validation.middleware");
const success_response_1 = require("../../common/responses/success.response");
const authentication_service_1 = require("./authentication.service");
const authentication_validation_1 = require("./authentication.validation");
const router = (0, express_1.Router)({ strict: true, caseSensitive: true });
router.post("/signup", (0, validation_middleware_1.validate)({ body: authentication_validation_1.signupSchema }), async (req, res, next) => {
    try {
        const data = await authentication_service_1.authenticationService.signup(req.body);
        return (0, success_response_1.successResponse)({
            res,
            statusCode: 201,
            message: "User registered successfully. OTP sent to email.",
            data,
        });
    }
    catch (error) {
        return next(error);
    }
});
router.post("/confirm-email", (0, validation_middleware_1.validate)({ body: authentication_validation_1.confirmEmailSchema }), async (req, res, next) => {
    try {
        const data = await authentication_service_1.authenticationService.confirmEmail(req.body);
        return (0, success_response_1.successResponse)({
            res,
            statusCode: 200,
            message: "Email confirmed successfully",
            data,
        });
    }
    catch (error) {
        return next(error);
    }
});
router.post("/login", (0, validation_middleware_1.validate)({ body: authentication_validation_1.loginSchema }), async (req, res, next) => {
    try {
        const data = await authentication_service_1.authenticationService.login(req.body);
        return (0, success_response_1.successResponse)({
            res,
            statusCode: 200,
            message: "Logged in successfully",
            data,
        });
    }
    catch (error) {
        return next(error);
    }
});
router.post("/refresh-token", (0, validation_middleware_1.validate)({ body: authentication_validation_1.refreshTokenSchema }), async (req, res, next) => {
    try {
        const data = await authentication_service_1.authenticationService.refreshToken(req.body.refreshToken);
        return (0, success_response_1.successResponse)({
            res,
            statusCode: 200,
            message: "Token refreshed successfully",
            data,
        });
    }
    catch (error) {
        return next(error);
    }
});
router.post("/logout", auth_middleware_1.authenticate, async (req, res, next) => {
    try {
        const data = await authentication_service_1.authenticationService.logout(req.user.userId, req.token);
        return (0, success_response_1.successResponse)({
            res,
            statusCode: 200,
            message: "Logged out successfully",
            data,
        });
    }
    catch (error) {
        return next(error);
    }
});
router.post("/gmail", (0, validation_middleware_1.validate)({ body: authentication_validation_1.gmailAuthSchema }), async (req, res, next) => {
    try {
        const data = await authentication_service_1.authenticationService.signupWithGoogle(req.body);
        return (0, success_response_1.successResponse)({
            res,
            statusCode: 200,
            message: "Google authentication successful",
            data,
        });
    }
    catch (error) {
        return next(error);
    }
});
exports.default = router;
