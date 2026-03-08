// src/features/auth/validations/login.validation.js
import { z } from "zod";

const passwordRules = {
  minLength: 8,
  maxLength: 16,
  uppercase: /[A-Z]/,
  lowercase: /[a-z]/,
  number: /\d/,
  special: /[@$!%*?&]/,
};

const strongPassword = z
  .string()
  .min(
    passwordRules.minLength,
    `At least ${passwordRules.minLength} characters`,
  )
  .max(passwordRules.maxLength, `At most ${passwordRules.maxLength} characters`)
  .regex(passwordRules.uppercase, "Must contain an uppercase letter")
  .regex(passwordRules.lowercase, "Must contain a lowercase letter")
  .regex(passwordRules.number, "Must contain a number")
  .regex(passwordRules.special, "Must contain a special character (@$!%*?&)");

/* ============================================
   LOGIN
============================================ */
export const loginSchema = z.object({
  identifier: z
    .string()
    .min(1, "Email or phone is required")
    .refine(
      (val) => {
        const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
        const isPhone = /^\+?\d{10,15}$/.test(val.replace(/\s/g, ""));
        return isEmail || isPhone;
      },
      { message: "Enter a valid email or phone number" },
    ),
  password: z
    .string()
    .min(
      passwordRules.minLength,
      `At least ${passwordRules.minLength} characters`,
    )
    .max(
      passwordRules.maxLength,
      `At most ${passwordRules.maxLength} characters`,
    ),
});

/* ============================================
   FORGOT PASSWORD — Step 1: identifier
============================================ */
export const forgotIdentifierSchema = z.object({
  identifier: z.string().min(1, "Email or phone is required"),
});

/* ============================================
   FORGOT PASSWORD — Step 2: phone (when email used)
============================================ */
export const forgotPhoneSchema = z.object({
  phone: z
    .string()
    .min(1, "Phone number is required")
    .refine((val) => /^\+?\d{10,15}$/.test(val.replace(/\s/g, "")), {
      message: "Enter a valid phone number with country code",
    }),
});

/* ============================================
   FORGOT PASSWORD — Step 4: new password
============================================ */
export const newPasswordSchema = z
  .object({
    newPassword: strongPassword,
    confirmNewPassword: z.string().min(1, "Please confirm your password"),
  })
  .refine((data) => data.newPassword === data.confirmNewPassword, {
    message: "Passwords do not match",
    path: ["confirmNewPassword"],
  });

/* ============================================
   RESET PASSWORD SCHEMA (alias for newPasswordSchema)
   - Exported separately so ForgotPassword.jsx can import it
============================================ */
export const resetPasswordSchema = newPasswordSchema;
