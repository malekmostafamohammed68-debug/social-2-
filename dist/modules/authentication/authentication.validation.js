"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.gmailAuthSchema = exports.refreshTokenSchema = exports.loginSchema = exports.confirmEmailSchema = exports.signupSchema = void 0;
const zod_1 = require("zod");
const general_fields_1 = require("../../common/validations/general.fields");
exports.signupSchema = zod_1.z
    .object({
    firstName: general_fields_1.generalFields.firstName,
    lastName: general_fields_1.generalFields.lastName,
    email: general_fields_1.generalFields.email,
    password: general_fields_1.generalFields.password,
    confirmPassword: general_fields_1.generalFields.confirmPassword,
    phone: general_fields_1.generalFields.phone,
})
    .strict()
    .refine((data) => data.password === data.confirmPassword, {
    message: "Password and confirmPassword do not match",
    path: ["confirmPassword"],
});
exports.confirmEmailSchema = zod_1.z
    .object({
    email: general_fields_1.generalFields.email,
    otp: general_fields_1.generalFields.otp,
})
    .strict();
exports.loginSchema = zod_1.z
    .object({
    email: general_fields_1.generalFields.email,
    password: zod_1.z.string({ error: "password is required" }).min(1, "password is required"),
})
    .strict();
exports.refreshTokenSchema = zod_1.z
    .object({
    refreshToken: zod_1.z
        .string({ error: "refreshToken is required" })
        .min(10, "Invalid refreshToken"),
})
    .strict();
exports.gmailAuthSchema = zod_1.z
    .object({
    idToken: zod_1.z.string({ error: "idToken is required" }).min(10, "Invalid Google idToken"),
})
    .strict();
