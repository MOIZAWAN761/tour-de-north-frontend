// src/features/auth/validations/signup.validation.js
import { z } from "zod";
import { countries } from "@/features/auth/config/countries.constants";

const passwordRules = {
  minLength: 8,
  maxLength: 16,
  uppercase: /[A-Z]/,
  lowercase: /[a-z]/,
  number: /\d/,
  special: /[@$!%*?&]/,
};

export const signupSchema = z
  .object({
    name: z
      .string()
      .min(3, "Name must be at least 3 characters")
      .max(50, "Name must be at most 50 characters"),

    email: z.string().email("Invalid email format"),

    country: z.string().min(1, "Country is required"),

    // Phone: user types LOCAL digits only (no country code in field)
    // e.g. for Pakistan (+92): user types "3001234567" (10 digits)
    phone: z.string().min(1, "Phone number is required"),

    cnic: z.string().regex(/^\d{5}-\d{7}-\d{1}$/, "Format: 13503-1214450-7"),

    password: z
      .string()
      .min(
        passwordRules.minLength,
        `At least ${passwordRules.minLength} characters`,
      )
      .max(
        passwordRules.maxLength,
        `At most ${passwordRules.maxLength} characters`,
      )
      .regex(passwordRules.uppercase, "Must contain an uppercase letter")
      .regex(passwordRules.lowercase, "Must contain a lowercase letter")
      .regex(passwordRules.number, "Must contain a number")
      .regex(
        passwordRules.special,
        "Must contain a special character (@$!%*?&)",
      ),

    confirmPassword: z.string().min(1, "Please confirm your password"),
  })
  .refine(
    (data) => {
      const country = countries.find((c) => c.id === data.country);
      if (!country) return false;

      // User types LOCAL digits only — strip any accidental spaces/dashes
      const localDigits = data.phone.replace(/\D/g, "");

      // Must match the country's local phone length exactly
      return localDigits.length === country.phoneLength;
    },
    {
      message: "Phone number length doesn't match selected country",
      path: ["phone"],
    },
  )
  .refine(
    (data) => {
      // Must be digits only (no letters, no +, no spaces)
      return /^\d+$/.test(data.phone.trim());
    },
    {
      message: "Phone must contain digits only (no country code)",
      path: ["phone"],
    },
  )
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });
