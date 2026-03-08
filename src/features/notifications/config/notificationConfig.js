// src/features/notifications/config/notificationConfig.js

import {
  Siren,
  TrafficCone,
  CloudLightning,
  ClipboardList,
  Settings,
} from "lucide-react";

export const NOTIFICATION_CATEGORIES = {
  SOS: "sos",
  TRAFFIC: "traffic",
  WEATHER: "weather",
  GUIDELINE: "guideline",
  SYSTEM: "system",
};

export const NOTIFICATION_TYPES = {
  SOS_STATUS: "sos_status",
  ADMIN_ALERT: "admin_alert",
  SYSTEM: "system",
  GENERAL: "general",
};

export const NOTIFICATION_PRIORITY = {
  LOW: "low",
  NORMAL: "normal",
  HIGH: "high",
  URGENT: "urgent",
};

// 🔥 Replace emoji with icon components
export const NOTIFICATION_CATEGORY_ICONS = {
  sos: Siren,
  traffic: TrafficCone,
  weather: CloudLightning,
  guideline: ClipboardList,
  system: Settings,
};

export const NOTIFICATION_CATEGORY_COLORS = {
  sos: "text-red-500",
  traffic: "text-orange-500",
  weather: "text-blue-500",
  guideline: "text-purple-500",
  system: "text-gray-500",
};

export const NOTIFICATIONS_PER_PAGE = 20;
