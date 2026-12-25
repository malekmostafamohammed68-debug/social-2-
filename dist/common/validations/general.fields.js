"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.generalFields = void 0;
const zod_1 = require("zod");
exports.generalFields = {
    firstName: zod_1.z
        .string({ error: "firstName is required" })
        .trim()
        .min(2, "firstName must be at least 2 characters")
        .max(30, "firstName must be at most 30 characters"),
    lastName: zod_1.z
        .string({ error: "lastName is required" })
        .trim()
        .min(2, "lastName must be at least 2 characters")
        .max(30, "lastName must be at most 30 characters"),
    email: zod_1.z
        .string({ error: "email is required" })
        .trim()
        .toLowerCase()
        .email("Invalid email format"),
    password: zod_1.z
        .string({ error: "password is required" })
        .min(8, "Password must be at least 8 characters")
        .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])/, "Password must contain uppercase, lowercase, number, and special character"),
    confirmPassword: zod_1.z.string({ error: "confirmPassword is required" }),
    phone: zod_1.z
        .string()
        .regex(/^(\+20|0)?1[0125][0-9]{8}$/, "Invalid Egyptian phone number")
        .optional(),
    otp: zod_1.z
        .string({ error: "OTP is required" })
        .length(6, "OTP must be 6 digits")
        .regex(/^\d+$/, "OTP must contain only numbers"),
    objectId: zod_1.z
        .string()
        .regex(/^[0-9a-fA-F]{24}$/, "Invalid MongoDB ObjectId"),
};
