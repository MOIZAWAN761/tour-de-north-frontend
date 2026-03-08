// src/features/auth/hooks/useDeviceId.js
import { useMemo } from "react";

/* ============================================
   useDeviceId
   - Returns a stable device ID stored in localStorage
   - Generates a UUID if not already present
   - Used for trusted device tracking on backend
============================================ */

export function useDeviceId() {
  const deviceId = useMemo(() => {
    const DEVICE_ID_KEY = "tourde_device_id";
    let id = localStorage.getItem(DEVICE_ID_KEY);

    if (!id) {
      id = generateDeviceId();
      localStorage.setItem(DEVICE_ID_KEY, id);
    }

    return id;
  }, []);

  return deviceId;
}

/* ============================================
   HELPER - Generate a UUID-like device ID
============================================ */
function generateDeviceId() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }

  // Fallback for older browsers
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}
