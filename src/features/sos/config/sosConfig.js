// src/features/sos/config/sosConfig.js

import {
  Siren,
  CheckCircle,
  Car,
  Check,
  XCircle,
  HeartPulse,
  Shield,
  Flame,
  AlertTriangle,
} from "lucide-react";

export const SOS_STATUS = {
  CREATED: "created",
  ACKNOWLEDGED: "acknowledged",
  RESPONDING: "responding",
  RESOLVED: "resolved",
  CANCELLED: "cancelled",
};

export const SOS_STATUS_CONFIG = {
  created: {
    label: "Created",
    color: "bg-red-500",
    textColor: "text-red-500",
    icon: Siren,
    description: "SOS sent, waiting for response",
  },
  acknowledged: {
    label: "Acknowledged",
    color: "bg-yellow-500",
    textColor: "text-yellow-500",
    icon: CheckCircle,
    description: "Police acknowledged your SOS",
  },
  responding: {
    label: "Responding",
    color: "bg-blue-500",
    textColor: "text-blue-500",
    icon: Car,
    description: "Help is on the way",
  },
  resolved: {
    label: "Resolved",
    color: "bg-green-500",
    textColor: "text-green-500",
    icon: Check,
    description: "Emergency resolved",
  },
  cancelled: {
    label: "Cancelled",
    color: "bg-gray-500",
    textColor: "text-gray-500",
    icon: XCircle,
    description: "SOS cancelled",
  },
};

export const EMERGENCY_TYPES = {
  medical: {
    label: "Medical Emergency",
    icon: HeartPulse,
    color: "text-red-500",
  },
  accident: {
    label: "Accident",
    icon: Car,
    color: "text-orange-500",
  },
  crime: {
    label: "Crime",
    icon: Shield,
    color: "text-purple-500",
  },
  fire: {
    label: "Fire",
    icon: Flame,
    color: "text-red-600",
  },
  other: {
    label: "Other",
    icon: AlertTriangle,
    color: "text-yellow-500",
  },
};

export const INJURY_LEVELS = {
  none: { label: "Not Injured", color: "text-green-500" },
  minor: { label: "Minor Injuries", color: "text-yellow-500" },
  serious: { label: "Serious Injuries", color: "text-orange-500" },
  critical: { label: "Critical Condition", color: "text-red-500" },
};

export const SOS_FOR = {
  SELF: "self",
  OTHER: "other",
};

export const RESOLUTION_TYPES = {
  genuine_emergency: {
    label: "Genuine Emergency",
    description: "Emergency assistance was provided",
  },
  accidental: {
    label: "Accidental",
    description: "SOS was activated accidentally",
  },
  false_alarm: {
    label: "False Alarm",
    description: "No emergency found",
  },
  duplicate: {
    label: "Duplicate",
    description: "Duplicate SOS report",
  },
};

// Countdown settings
export const COUNTDOWN_DURATION = 5;
export const COUNTDOWN_VIBRATION_PATTERN = [200, 100, 200, 100, 200];

// Rate limiting
export const SOS_RATE_LIMIT_MESSAGE =
  "You have created too many SOS alarms recently. Please wait before creating another.";
