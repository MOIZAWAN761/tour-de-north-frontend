// src/features/places/validations/place.validation.js
import { z } from "zod";

const REGIONS = ["Kaghan", "Naran", "Shogran"];
const SAFETY = ["safe", "caution", "danger"];

// ── Mansehra district approximate bounding box ──────────────────────────────
// Lat: 34.2° – 35.2°   Lon: 73.1° – 74.0°
// This covers Kaghan Valley, Naran, Shogran and surrounding area
const MANSEHRA_LAT_MIN = 34.2;
const MANSEHRA_LAT_MAX = 35.2;
const MANSEHRA_LON_MIN = 73.1;
const MANSEHRA_LON_MAX = 74.0;

const latitudeField = z
  .string()
  .min(1, "Latitude is required")
  .refine((v) => !isNaN(Number(v)), "Must be a valid number")
  .refine(
    (v) => Number(v) >= -90 && Number(v) <= 90,
    "Latitude must be between -90 and 90",
  )
  .refine(
    (v) => Number(v) >= MANSEHRA_LAT_MIN && Number(v) <= MANSEHRA_LAT_MAX,
    `Latitude must be within Mansehra district (${MANSEHRA_LAT_MIN}° – ${MANSEHRA_LAT_MAX}°)`,
  );

const longitudeField = z
  .string()
  .min(1, "Longitude is required")
  .refine((v) => !isNaN(Number(v)), "Must be a valid number")
  .refine(
    (v) => Number(v) >= -180 && Number(v) <= 180,
    "Longitude must be between -180 and 180",
  )
  .refine(
    (v) => Number(v) >= MANSEHRA_LON_MIN && Number(v) <= MANSEHRA_LON_MAX,
    `Longitude must be within Mansehra district (${MANSEHRA_LON_MIN}° – ${MANSEHRA_LON_MAX}°)`,
  );

export const createPlaceSchema = z.object({
  name: z
    .string()
    .min(3, "Name must be at least 3 characters")
    .max(255, "Name must be less than 255 characters"),

  description: z
    .string()
    .max(2000, "Description too long")
    .optional()
    .or(z.literal("")),

  region: z.enum(REGIONS, { required_error: "Region is required" }),

  type: z.string().optional().or(z.literal("")),

  latitude: latitudeField,
  longitude: longitudeField,

  safetyStatus: z.enum(SAFETY).optional().default("safe"),

  safetyMessage: z
    .string()
    .max(500, "Safety message too long")
    .optional()
    .or(z.literal("")),
});

export const updatePlaceSchema = z.object({
  name: z
    .string()
    .min(3, "Name must be at least 3 characters")
    .max(255, "Name must be less than 255 characters")
    .optional()
    .or(z.literal("")),

  description: z
    .string()
    .max(2000, "Description too long")
    .optional()
    .or(z.literal("")),

  region: z.enum(REGIONS).optional(),

  type: z.string().optional().or(z.literal("")),

  // Coordinates are optional on edit but still validated if provided
  latitude: z
    .string()
    .refine((v) => !v || !isNaN(Number(v)), "Must be a valid number")
    .refine(
      (v) =>
        !v || (Number(v) >= MANSEHRA_LAT_MIN && Number(v) <= MANSEHRA_LAT_MAX),
      `Latitude must be within Mansehra district (${MANSEHRA_LAT_MIN}° – ${MANSEHRA_LAT_MAX}°)`,
    )
    .optional()
    .or(z.literal("")),

  longitude: z
    .string()
    .refine((v) => !v || !isNaN(Number(v)), "Must be a valid number")
    .refine(
      (v) =>
        !v || (Number(v) >= MANSEHRA_LON_MIN && Number(v) <= MANSEHRA_LON_MAX),
      `Longitude must be within Mansehra district (${MANSEHRA_LON_MIN}° – ${MANSEHRA_LON_MAX}°)`,
    )
    .optional()
    .or(z.literal("")),

  safetyStatus: z.enum(SAFETY).optional(),

  safetyMessage: z
    .string()
    .max(500, "Safety message too long")
    .optional()
    .or(z.literal("")),
});

export const safetyStatusSchema = z.object({
  safetyStatus: z.enum(SAFETY, { required_error: "Safety status is required" }),
  safetyMessage: z
    .string()
    .max(500, "Safety message too long")
    .optional()
    .or(z.literal("")),
});
