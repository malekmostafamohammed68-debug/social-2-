"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validate = void 0;
const app_error_1 = require("../exceptions/app.error");
const validate = (schemas) => {
    return (req, _res, next) => {
        const validationErrors = [];
        const targets = ["body", "params", "query"];
        for (const target of targets) {
            const schema = schemas[target];
            if (!schema)
                continue;
            const result = schema.safeParse(req[target]);
            if (!result.success) {
                const zodError = result.error;
                for (const issue of zodError.issues) {
                    validationErrors.push({
                        location: target,
                        field: issue.path.join(".") || target,
                        message: issue.message,
                    });
                }
            }
            else {
                if (target === "query") {
                    _res.locals.validatedQuery = result.data;
                    Object.defineProperty(req, "query", {
                        value: result.data,
                        writable: true,
                        configurable: true,
                    });
                }
                else {
                    req[target] = result.data;
                }
            }
        }
        if (validationErrors.length > 0) {
            return next(new app_error_1.BadRequestException("Validation Error", validationErrors));
        }
        return next();
    };
};
exports.validate = validate;
