// src/features/hotels/validations/hotel.validation.js
import { z } from "zod";

const REGIONS = ["Kaghan", "Naran", "Shogran"];

// Mansehra district bounding box (same as places module)
const LAT_MIN = 34.2,
  LAT_MAX = 35.2;
const LON_MIN = 73.1,
  LON_MAX = 74.0;

const latField = z
  .string()
  .min(1, "Latitude is required")
  .refine((v) => !isNaN(Number(v)), "Must be a valid number")
  .refine(
    (v) => Number(v) >= -90 && Number(v) <= 90,
    "Latitude must be -90 to 90",
  )
  .refine(
    (v) => Number(v) >= LAT_MIN && Number(v) <= LAT_MAX,
    `Latitude must be within Mansehra district (${LAT_MIN}° – ${LAT_MAX}°)`,
  );

const lonField = z
  .string()
  .min(1, "Longitude is required")
  .refine((v) => !isNaN(Number(v)), "Must be a valid number")
  .refine(
    (v) => Number(v) >= -180 && Number(v) <= 180,
    "Longitude must be -180 to 180",
  )
  .refine(
    (v) => Number(v) >= LON_MIN && Number(v) <= LON_MAX,
    `Longitude must be within Mansehra district (${LON_MIN}° – ${LON_MAX}°)`,
  );

const optionalLatField = z
  .string()
  .refine((v) => !v || !isNaN(Number(v)), "Must be a valid number")
  .refine(
    (v) => !v || (Number(v) >= LAT_MIN && Number(v) <= LAT_MAX),
    `Latitude must be within Mansehra district (${LAT_MIN}° – ${LAT_MAX}°)`,
  )
  .optional()
  .or(z.literal(""));

const optionalLonField = z
  .string()
  .refine((v) => !v || !isNaN(Number(v)), "Must be a valid number")
  .refine(
    (v) => !v || (Number(v) >= LON_MIN && Number(v) <= LON_MAX),
    `Longitude must be within Mansehra district (${LON_MIN}° – ${LON_MAX}°)`,
  )
  .optional()
  .or(z.literal(""));

export const createHotelSchema = z.object({
  name: z
    .string()
    .min(3, "Name must be at least 3 characters")
    .max(255, "Name must be less than 255 characters"),

  address: z
    .string()
    .min(5, "Address must be at least 5 characters")
    .max(500, "Address too long"),

  region: z.enum(REGIONS, { required_error: "Region is required" }),

  latitude: latField,
  longitude: lonField,

  phone: z.string().max(20, "Phone too long").optional().or(z.literal("")),

  email: z
    .string()
    .email("Invalid email format")
    .max(100, "Email too long")
    .optional()
    .or(z.literal("")),

  description: z
    .string()
    .max(5000, "Description too long")
    .optional()
    .or(z.literal("")),

  isAllSeason: z.boolean().default(false),

  seasonOpenFrom: z
    .string()
    .refine(
      (v) => !v || (!isNaN(Number(v)) && Number(v) >= 1 && Number(v) <= 12),
      "Must be 1–12",
    )
    .optional()
    .or(z.literal("")),

  seasonOpenTo: z
    .string()
    .refine(
      (v) => !v || (!isNaN(Number(v)) && Number(v) >= 1 && Number(v) <= 12),
      "Must be 1–12",
    )
    .optional()
    .or(z.literal("")),

  amenities: z.array(z.string()).optional().default([]),
});

export const updateHotelSchema = z.object({
  name: z
    .string()
    .min(3, "Name must be at least 3 characters")
    .max(255, "Name must be less than 255 characters")
    .optional()
    .or(z.literal("")),

  address: z.string().max(500, "Address too long").optional().or(z.literal("")),

  region: z.enum(REGIONS).optional(),

  latitude: optionalLatField,
  longitude: optionalLonField,

  phone: z.string().max(20, "Phone too long").optional().or(z.literal("")),

  email: z
    .string()
    .email("Invalid email format")
    .max(100, "Email too long")
    .optional()
    .or(z.literal("")),

  description: z
    .string()
    .max(5000, "Description too long")
    .optional()
    .or(z.literal("")),

  isAllSeason: z.boolean().optional(),

  seasonOpenFrom: z
    .string()
    .refine(
      (v) => !v || (!isNaN(Number(v)) && Number(v) >= 1 && Number(v) <= 12),
      "Must be 1–12",
    )
    .optional()
    .or(z.literal("")),

  seasonOpenTo: z
    .string()
    .refine(
      (v) => !v || (!isNaN(Number(v)) && Number(v) >= 1 && Number(v) <= 12),
      "Must be 1–12",
    )
    .optional()
    .or(z.literal("")),

  amenities: z.array(z.string()).optional(),
});
