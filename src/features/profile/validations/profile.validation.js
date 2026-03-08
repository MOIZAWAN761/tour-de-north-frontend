import { z } from "zod";

/* ============================================
   PROFILE VALIDATION SCHEMAS
   Matches patterns from jeeps module
   - Phone: Pakistani format
   - CNIC: 13 digits with optional dashes
============================================ */

// ── CNIC: 13 digits, optional dashes ─────────────────────────────────────────
const cnicSchema = z
  .string()
  .refine(
    (v) => !v || /^\d{13}$|^\d{5}-\d{7}-\d{1}$/.test(v.replace(/\s/g, "")),
    "CNIC must be 13 digits (e.g. 3520112345671 or 35201-1234567-1)",
  );

// ── Pakistani phone ───────────────────────────────────────────────────────────
const phoneSchema = z
  .string()
  .refine(
    (v) => !v || /^(\+92|92|0)?3\d{9}$/.test(v.replace(/[\s\-()]/g, "")),
    "Use format: 03XXXXXXXXX or +923XXXXXXXXX",
  );

// ── Email validation ──────────────────────────────────────────────────────────
const emailSchema = z
  .string()
  .email("Invalid email format")
  .optional()
  .or(z.literal(""));

// ── Emergency contact object schema ───────────────────────────────────────────
const emergencyContactSchema = z
  .object({
    name: z.string().max(100, "Name too long").optional().or(z.literal("")),
    relationship: z
      .string()
      .max(50, "Relationship too long")
      .optional()
      .or(z.literal("")),
    phone: phoneSchema.optional().or(z.literal("")),
    email: emailSchema,
    address: z
      .string()
      .max(500, "Address too long")
      .optional()
      .or(z.literal("")),
  })
  .optional()
  .nullable();

/* ============================================
   UPDATE OWN PROFILE SCHEMA
   For PATCH /api/profile/me
   - Name is editable (users table)
   - All profile fields optional
   - Email/Phone/CNIC NOT included (read-only)
============================================ */
export const updateProfileSchema = z.object({
  // From users table
  name: z
    .string()
    .min(3, "Name must be at least 3 characters")
    .max(50, "Name too long")
    .optional()
    .or(z.literal("")),

  // From profile table
  dob: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid date format (YYYY-MM-DD)")
    .optional()
    .or(z.literal("")),

  gender: z.enum(["male", "female", "other", ""]).optional(),

  nationality: z
    .string()
    .max(50, "Nationality too long")
    .optional()
    .or(z.literal("")),

  addressLine: z
    .string()
    .max(500, "Address too long")
    .optional()
    .or(z.literal("")),

  city: z.string().max(50, "City too long").optional().or(z.literal("")),

  province: z
    .string()
    .max(50, "Province too long")
    .optional()
    .or(z.literal("")),

  country: z.string().max(50, "Country too long").optional().or(z.literal("")),

  postalCode: z
    .string()
    .max(20, "Postal code too long")
    .optional()
    .or(z.literal("")),

  emergencyContact: emergencyContactSchema,
});

/* ============================================
   ADMIN UPDATE USER SCHEMA
   For PATCH /api/police/profiles/:userId
   - Can update sensitive fields (email, phone, cnic, role)
   - Role restricted for non-superadmins (handled in component)
============================================ */
export const adminUpdateUserSchema = z.object({
  // Users table (sensitive)
  name: z
    .string()
    .min(3, "Name must be at least 3 characters")
    .max(50)
    .optional()
    .or(z.literal("")),

  email: z.string().email("Invalid email format").optional().or(z.literal("")),

  phone: phoneSchema.optional().or(z.literal("")),

  cnic: cnicSchema.optional().or(z.literal("")),

  role: z.enum(["user", "police", "admin", "superadmin"]).optional(),

  // Profile table fields (same as above)
  dob: z.string().optional().or(z.literal("")),
  gender: z.enum(["male", "female", "other", ""]).optional(),
  nationality: z.string().max(50).optional().or(z.literal("")),
  addressLine: z.string().max(500).optional().or(z.literal("")),
  city: z.string().max(50).optional().or(z.literal("")),
  province: z.string().max(50).optional().or(z.literal("")),
  country: z.string().max(50).optional().or(z.literal("")),
  postalCode: z.string().max(20).optional().or(z.literal("")),
  emergencyContact: emergencyContactSchema,
});

/* ============================================
   PROFILE IMAGE SCHEMA
   Validates file before upload
============================================ */
export const profileImageSchema = z.object({
  file: z
    .instanceof(File)
    .refine(
      (file) => file.size <= 5 * 1024 * 1024,
      "File size must be less than 5MB",
    )
    .refine(
      (file) =>
        ["image/jpeg", "image/png", "image/gif", "image/webp"].includes(
          file.type,
        ),
      "Only JPG, PNG, GIF, WEBP images are allowed",
    ),
});
