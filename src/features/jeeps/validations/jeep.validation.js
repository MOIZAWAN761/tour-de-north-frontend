// src/features/jeeps/validations/jeep.validation.js
import { z } from "zod";

const REGIONS = ["Kaghan", "Naran", "Shogran"];

// ── CNIC: 13 digits, optional dashes ─────────────────────────────────────────
const cnicSchema = z
  .string()
  .min(1, "CNIC is required")
  .refine(
    (v) => /^\d{13}$|^\d{5}-\d{7}-\d{1}$/.test(v.replace(/\s/g, "")),
    "CNIC must be 13 digits (e.g. 3520112345671 or 35201-1234567-1)",
  );

// ── Pakistani phone ───────────────────────────────────────────────────────────
const phoneSchema = z
  .string()
  .min(1, "Phone is required")
  .refine(
    (v) => /^(\+92|92|0)?3\d{9}$/.test(v.replace(/[\s\-()]/g, "")),
    "Use format: 03XXXXXXXXX or +923XXXXXXXXX",
  );

/* ============================================================
   DRIVER SCHEMAS
============================================================ */
export const createDriverSchema = z.object({
  fullName: z
    .string()
    .min(3, "Name must be at least 3 characters")
    .max(255, "Name too long"),
  cnic: cnicSchema,
  phone: phoneSchema,
  address: z.string().max(500, "Address too long").optional().or(z.literal("")),
});

export const updateDriverSchema = z.object({
  fullName: z.string().min(3).max(255).optional().or(z.literal("")),
  cnic: z
    .string()
    .refine(
      (v) => !v || /^\d{13}$|^\d{5}-\d{7}-\d{1}$/.test(v.replace(/\s/g, "")),
      "CNIC must be 13 digits",
    )
    .optional()
    .or(z.literal("")),
  phone: z
    .string()
    .refine(
      (v) => !v || /^(\+92|92|0)?3\d{9}$/.test(v.replace(/[\s\-()]/g, "")),
      "Use format: 03XXXXXXXXX",
    )
    .optional()
    .or(z.literal("")),
  address: z.string().max(500).optional().or(z.literal("")),
});

/* ============================================================
   JEEP SCHEMAS
============================================================ */
// Driver sub-object for "create jeep with new driver"
const driverSubSchema = z.object({
  fullName: z
    .string()
    .min(3, "Driver name must be at least 3 characters")
    .max(255),
  cnic: cnicSchema,
  phone: phoneSchema,
  address: z.string().max(500).optional().or(z.literal("")),
});

export const createJeepWithNewDriverSchema = z.object({
  name: z.string().min(3, "Name must be at least 3 characters").max(255),
  description: z.string().max(2000).optional().or(z.literal("")),
  region: z.enum(REGIONS, { required_error: "Region is required" }),
  jeepNumber: z.string().min(3, "Jeep number required").max(50),
  vehicleType: z.string().max(50).optional().or(z.literal("")),
  capacity: z
    .string()
    .min(1, "Capacity is required")
    .refine(
      (v) => !isNaN(Number(v)) && Number(v) >= 1 && Number(v) <= 50,
      "Capacity must be 1–50",
    ),
  driver: driverSubSchema,
});

export const createJeepWithExistingDriverSchema = z.object({
  name: z.string().min(3, "Name must be at least 3 characters").max(255),
  description: z.string().max(2000).optional().or(z.literal("")),
  region: z.enum(REGIONS, { required_error: "Region is required" }),
  jeepNumber: z.string().min(3, "Jeep number required").max(50),
  vehicleType: z.string().max(50).optional().or(z.literal("")),
  capacity: z
    .string()
    .min(1, "Capacity is required")
    .refine(
      (v) => !isNaN(Number(v)) && Number(v) >= 1 && Number(v) <= 50,
      "Capacity must be 1–50",
    ),
  driverId: z
    .string()
    .min(1, "Driver is required")
    .refine((v) => !isNaN(Number(v)) && Number(v) > 0, "Select a valid driver"),
});

export const updateJeepSchema = z.object({
  name: z.string().min(3).max(255).optional().or(z.literal("")),
  description: z.string().max(2000).optional().or(z.literal("")),
  region: z.enum(REGIONS).optional(),
  jeepNumber: z.string().min(3).max(50).optional().or(z.literal("")),
  vehicleType: z.string().max(50).optional().or(z.literal("")),
  capacity: z
    .string()
    .refine(
      (v) => !v || (!isNaN(Number(v)) && Number(v) >= 1 && Number(v) <= 50),
      "Capacity must be 1–50",
    )
    .optional()
    .or(z.literal("")),
});
