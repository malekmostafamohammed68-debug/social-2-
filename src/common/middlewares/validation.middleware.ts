import { NextFunction, Request, Response } from "express";
import { ZodError, ZodSchema } from "zod";
import { BadRequestException } from "../exceptions/app.error";

interface IValidationSchemas {
  body?: ZodSchema;
  params?: ZodSchema;
  query?: ZodSchema;
}

export const validate = (schemas: IValidationSchemas) => {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const validationErrors: Array<{
      location: "body" | "params" | "query";
      field: string;
      message: string;
    }> = [];

    const targets: Array<"body" | "params" | "query"> = ["body", "params", "query"];

    for (const target of targets) {
      const schema = schemas[target];
      if (!schema) continue;

      const result = schema.safeParse(req[target]);

      if (!result.success) {
        const zodError: ZodError = result.error;
        for (const issue of zodError.issues) {
          validationErrors.push({
            location: target,
            field: issue.path.join(".") || target,
            message: issue.message,
          });
        }
      } else {
        if (target === "query") {
  _res.locals.validatedQuery = result.data;
  Object.defineProperty(req, "query", {
    value: result.data,
    writable: true,
    configurable: true,
  });
} else {
  req[target] = result.data;
}

      }
    }

    if (validationErrors.length > 0) {
      return next(new BadRequestException("Validation Error", validationErrors));
    }

    return next();
  };
};
