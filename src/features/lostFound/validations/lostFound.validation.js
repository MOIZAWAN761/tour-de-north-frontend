// src/features/lostFound/validations/lostFound.validation.js
import { z } from "zod";

const CATEGORIES = [
  "Wallet",
  "Phone",
  "Documents",
  "Keys",
  "Bag",
  "Jewelry",
  "Electronics",
  "Clothing",
  "Accessories",
  "Vehicle",
  "Pet",
  "Other",
];

const phoneRegex = /^(03\d{9}|92\d{10})$/;

// ── Create Lost Report ───────────────────────────────────────────────────────
export const createLostReportSchema = z.object({
  itemCategory: z.enum(CATEGORIES, { required_error: "Category is required" }),
  itemName: z
    .string()
    .min(3, "Item name must be at least 3 characters")
    .max(255, "Item name must be max 255 characters"),
  description: z
    .string()
    .min(10, "Description must be at least 10 characters")
    .max(2000, "Description must be max 2000 characters"),
  lostLocation: z
    .string()
    .min(1, "Lost location is required")
    .max(255, "Location must be max 255 characters"),
  lostDate: z
    .string()
    .min(1, "Lost date is required")
    .refine((d) => !isNaN(new Date(d).getTime()), "Invalid date")
    .refine((d) => new Date(d) <= new Date(), "Date cannot be in the future"),
  contactPhone: z
    .string()
    .regex(phoneRegex, "Use format: 03xxxxxxxxx or 92xxxxxxxxxx"),
  contactEmail: z
    .string()
    .email("Invalid email format")
    .optional()
    .or(z.literal("")),
  latitude: z.string().optional(),
  longitude: z.string().optional(),
});

// ── Create Found Report ───────────────────────────────────────────────────────
export const createFoundReportSchema = z.object({
  itemCategory: z.enum(CATEGORIES, { required_error: "Category is required" }),
  itemName: z
    .string()
    .min(3, "Item name must be at least 3 characters")
    .max(255, "Item name must be max 255 characters"),
  description: z
    .string()
    .min(10, "Description must be at least 10 characters")
    .max(2000, "Description must be max 2000 characters"),
  foundLocation: z
    .string()
    .min(1, "Found location is required")
    .max(255, "Location must be max 255 characters"),
  foundDate: z
    .string()
    .min(1, "Found date is required")
    .refine((d) => !isNaN(new Date(d).getTime()), "Invalid date")
    .refine((d) => new Date(d) <= new Date(), "Date cannot be in the future"),
  currentLocation: z
    .string()
    .min(1, "Current location is required")
    .max(255, "Location must be max 255 characters"),
  contactPhone: z
    .string()
    .regex(phoneRegex, "Use format: 03xxxxxxxxx or 92xxxxxxxxxx"),
  contactEmail: z
    .string()
    .email("Invalid email format")
    .optional()
    .or(z.literal("")),
  latitude: z.string().optional(),
  longitude: z.string().optional(),
});

// ── Claim Schema ──────────────────────────────────────────────────────────────
export const claimSchema = z.object({
  notes: z
    .string()
    .min(10, "Notes must be at least 10 characters")
    .max(1000, "Notes must be max 1000 characters"),
});

// ── Create Resolved Case ──────────────────────────────────────────────────────
export const resolvedCaseSchema = z
  .object({
    lostReportId: z.string().optional(),
    foundReportId: z.string().optional(),
    resolutionType: z.enum(
      [
        "returned_to_owner",
        "claimed_at_station",
        "false_claim",
        "donated",
        "disposed",
        "transferred",
      ],
      { required_error: "Resolution type is required" },
    ),
    resolutionNotes: z.string().max(2000).optional().or(z.literal("")),
    verificationMethod: z.string().max(500).optional().or(z.literal("")),
  })
  .refine((d) => d.lostReportId || d.foundReportId, {
    message: "At least one report ID (lost or found) is required",
    path: ["lostReportId"],
  });

// ── Update Status Schema ──────────────────────────────────────────────────────
export const updateStatusSchema = z.object({
  status: z.enum(["active", "resolved", "expired", "transferred"]),
});
