"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ConflictException = exports.NotFoundException = exports.ForbiddenException = exports.UnauthorizedException = exports.BadRequestException = exports.AppError = void 0;
class AppError extends Error {
    statusCode;
    details;
    constructor(message, statusCode = 500, details) {
        super(message);
        this.statusCode = statusCode;
        this.details = details;
        Object.setPrototypeOf(this, new.target.prototype);
        Error.captureStackTrace(this);
    }
}
exports.AppError = AppError;
class BadRequestException extends AppError {
    constructor(message = "Bad Request", details) {
        super(message, 400, details);
    }
}
exports.BadRequestException = BadRequestException;
class UnauthorizedException extends AppError {
    constructor(message = "Unauthorized", details) {
        super(message, 401, details);
    }
}
exports.UnauthorizedException = UnauthorizedException;
class ForbiddenException extends AppError {
    constructor(message = "Forbidden", details) {
        super(message, 403, details);
    }
}
exports.ForbiddenException = ForbiddenException;
class NotFoundException extends AppError {
    constructor(message = "Not Found", details) {
        super(message, 404, details);
    }
}
exports.NotFoundException = NotFoundException;
class ConflictException extends AppError {
    constructor(message = "Conflict", details) {
        super(message, 409, details);
    }
}
exports.ConflictException = ConflictException;
