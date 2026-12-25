"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.globalErrorHandler = void 0;
const app_error_1 = require("../exceptions/app.error");
const globalErrorHandler = (err, _req, res, _next) => {
    const statusCode = err instanceof app_error_1.AppError ? err.statusCode : 500;
    const message = err.message || "Internal Server Error";
    const details = err instanceof app_error_1.AppError ? err.details : undefined;
    return res.status(statusCode).json({
        success: false,
        message,
        ...(details !== undefined && { details }),
        ...(process.env.NODE_ENV !== "production" && { stack: err.stack }),
    });
};
exports.globalErrorHandler = globalErrorHandler;
