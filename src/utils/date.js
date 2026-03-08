// src/utils/date.js

/**
 * Converts UTC database time to Pakistan local time (UTC+5)
 * Your backend sends timestamps in UTC with 'Z' suffix
 */
export const formatSOSTime = (utcDateString) => {
  if (!utcDateString) return null;

  try {
    // Parse the UTC date from database (it's already in UTC)
    const date = new Date(utcDateString);

    // Check if valid date
    if (isNaN(date.getTime())) {
      console.error("Invalid date:", utcDateString);
      return null;
    }

    // Pakistan is UTC+5 (no DST)
    // Get UTC hours and add 5
    const utcHours = date.getUTCHours();
    const utcMinutes = date.getUTCMinutes();
    const utcSeconds = date.getUTCSeconds();

    // Create Pakistan time by adding 5 hours to UTC
    const pakistanDate = new Date(date);
    pakistanDate.setUTCHours(utcHours + 5, utcMinutes, utcSeconds);

    // Calculate time difference using UTC for accuracy
    const now = new Date();
    const utcNow = Date.UTC(
      now.getUTCFullYear(),
      now.getUTCMonth(),
      now.getUTCDate(),
      now.getUTCHours(),
      now.getUTCMinutes(),
      now.getUTCSeconds(),
    );

    const diffSeconds = Math.floor((utcNow - date.getTime()) / 1000);
    const diffMinutes = Math.floor(diffSeconds / 60);
    const diffHours = Math.floor(diffMinutes / 60);
    const diffDays = Math.floor(diffHours / 24);

    let relative;
    if (diffSeconds < 5) {
      relative = "just now";
    } else if (diffSeconds < 60) {
      relative = `${diffSeconds} seconds ago`;
    } else if (diffMinutes < 60) {
      relative = `${diffMinutes} minute${diffMinutes > 1 ? "s" : ""} ago`;
    } else if (diffHours < 24) {
      relative = `${diffHours} hour${diffHours > 1 ? "s" : ""} ago`;
    } else if (diffDays < 30) {
      relative = `${diffDays} day${diffDays > 1 ? "s" : ""} ago`;
    } else {
      relative = pakistanDate.toLocaleDateString("en-PK", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
    }

    // Format absolute time in Pakistan time
    const absolute = pakistanDate.toLocaleString("en-PK", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
      timeZone: "Asia/Karachi", // Force Pakistan timezone
    });

    // Debug info - remove in production
    console.log("Date conversion:", {
      raw: utcDateString,
      utc: date.toISOString(),
      utcHours: date.getUTCHours(),
      pakistanHours: utcHours + 5,
      pakistanTime: pakistanDate.toLocaleString("en-PK", {
        timeZone: "Asia/Karachi",
      }),
      diffSeconds,
      relative,
    });

    return {
      relative,
      absolute,
      utc: date.toISOString(),
      local: pakistanDate.toLocaleString("en-PK", { timeZone: "Asia/Karachi" }),
      raw: date,
    };
  } catch (error) {
    console.error("Date formatting error:", error);
    return null;
  }
};

/**
 * Simple relative time formatter
 */
export const formatRelativeTime = (utcDateString) => {
  const formatted = formatSOSTime(utcDateString);
  return formatted?.relative || "Unknown time";
};

/**
 * Simple absolute time formatter
 */
export const formatAbsoluteTime = (utcDateString) => {
  const formatted = formatSOSTime(utcDateString);
  return formatted?.absolute || "Unknown date";
};

/**
 * Debug function to check what's coming from backend
 */
export const debugTimestamp = (utcDateString) => {
  if (!utcDateString) return "No timestamp";

  const date = new Date(utcDateString);
  return {
    raw: utcDateString,
    utcISO: date.toISOString(),
    utcHours: date.getUTCHours(),
    utcMinutes: date.getUTCMinutes(),
    localHours: date.getHours(),
    localMinutes: date.getMinutes(),
    timezoneOffset: date.getTimezoneOffset(),
    isValid: !isNaN(date.getTime()),
  };
};
