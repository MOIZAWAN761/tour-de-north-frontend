// src/features/sos/validations/sos.validation.js

import { z } from "zod";

// Create SOS for Self
export const createSosForSelfSchema = z.object({
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  locationAccuracy: z.number().positive().optional(),
});

// Create SOS for Other
export const createSosForOtherSchema = z.object({
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  locationAccuracy: z.number().positive().optional(),
  otherPersonName: z.string().min(2).max(255),
  otherPersonPhone: z.string().regex(/^(\+92|0)?[0-9]{10}$/),
  otherPersonRelation: z.string().min(2).max(100),
  emergencyType: z
    .enum(["medical", "accident", "crime", "fire", "other"])
    .optional(),
  quickNote: z.string().max(500).optional(),
  estimatedCasualties: z.number().min(1).max(100).optional(),
});

// Update SOS Context (Emergency Details)
export const updateSosContextSchema = z.object({
  emergencyType: z.enum(["medical", "accident", "crime", "fire", "other"]),
  quickNote: z.string().max(500).optional(),
  estimatedCasualties: z.number().min(1).max(100).default(1),
  userInjuredLevel: z
    .enum(["none", "minor", "serious", "critical"])
    .default("none"),
  canReceiveCall: z.boolean().default(true),
});

// Resolve SOS (Admin)
export const resolveSosSchema = z.object({
  resolutionType: z.enum([
    "genuine_emergency",
    "accidental",
    "false_alarm",
    "duplicate",
  ]),
  notes: z.string().max(1000).optional(),
});
