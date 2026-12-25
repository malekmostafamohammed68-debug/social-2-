import { z } from "zod";
import { generalFields } from "../../common/validations/general.fields";

export const signupSchema = z
  .object({
    firstName: generalFields.firstName,
    lastName: generalFields.lastName,
    email: generalFields.email,
    password: generalFields.password,
    confirmPassword: generalFields.confirmPassword,
    phone: generalFields.phone,
  })
  .strict()
  .refine((data) => data.password === data.confirmPassword, {
    message: "Password and confirmPassword do not match",
    path: ["confirmPassword"],
  });

export const confirmEmailSchema = z
  .object({
    email: generalFields.email,
    otp: generalFields.otp,
  })
  .strict();

export const loginSchema = z
  .object({
    email: generalFields.email,
    password: z.string({ error: "password is required" }).min(1, "password is required"),
  })
  .strict();

export const refreshTokenSchema = z
  .object({
    refreshToken: z
      .string({ error: "refreshToken is required" })
      .min(10, "Invalid refreshToken"),
  })
  .strict();

export const gmailAuthSchema = z
  .object({
    idToken: z.string({ error: "idToken is required" }).min(10, "Invalid Google idToken"),
  })
  .strict();

export type ISignupDto = z.infer<typeof signupSchema>;
export type IConfirmEmailDto = z.infer<typeof confirmEmailSchema>;
export type ILoginDto = z.infer<typeof loginSchema>;
export type IRefreshTokenDto = z.infer<typeof refreshTokenSchema>;
export type IGmailAuthDto = z.infer<typeof gmailAuthSchema>;
