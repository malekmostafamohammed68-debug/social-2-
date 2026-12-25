import { z } from "zod";

export const generalFields = {
  firstName: z
    .string({ error: "firstName is required" })
    .trim()
    .min(2, "firstName must be at least 2 characters")
    .max(30, "firstName must be at most 30 characters"),

  lastName: z
    .string({ error: "lastName is required" })
    .trim()
    .min(2, "lastName must be at least 2 characters")
    .max(30, "lastName must be at most 30 characters"),

  email: z
    .string({ error: "email is required" })
    .trim()
    .toLowerCase()
    .email("Invalid email format"),

  password: z
    .string({ error: "password is required" })
    .min(8, "Password must be at least 8 characters")
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])/,
      "Password must contain uppercase, lowercase, number, and special character"
    ),

  confirmPassword: z.string({ error: "confirmPassword is required" }),

  phone: z
    .string()
    .regex(/^(\+20|0)?1[0125][0-9]{8}$/, "Invalid Egyptian phone number")
    .optional(),

  otp: z
    .string({ error: "OTP is required" })
    .length(6, "OTP must be 6 digits")
    .regex(/^\d+$/, "OTP must contain only numbers"),

  objectId: z
    .string()
    .regex(/^[0-9a-fA-F]{24}$/, "Invalid MongoDB ObjectId"),
};
