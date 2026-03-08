import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { setError } from "@/store/error.slice";
import {
  getAccessToken,
  getRefreshToken,
  setTokens,
  clearTokens,
} from "@/utils/token";

/**
 * baseApi — RTK Query base configuration
 *
 * Mirrors src/services/api.js behavior exactly:
 *   ✅ Attaches Authorization Bearer token to every request
 *   ✅ 401 → refresh token → retry original request
 *   ✅ 401 refresh fail → clear tokens → redirect /auth/login
 *   ✅ 403 → dispatch error page  (EXCEPT silent routes — see below)
 *   ✅ 404 → dispatch error page (for non-list endpoints)
 *   ✅ 500+ → dispatch error page
 *
 * SILENT 403/404 routes:
 *   Count queries (?limit=1), statistics, analytics, and region queries
 *   should NOT crash to an error page when they fail — they're dashboard
 *   widgets that gracefully show 0 or empty state instead.
 *
 *   Pattern: any URL containing these segments is treated as silent:
 *     limit=1, statistics, analytics, region/
 */

// URLs matching these patterns fail silently (no error page redirect)
const SILENT_PATTERNS = [
  "limit=1", // count queries
  "statistics", // L&F stats, SOS stats
  "analytics", // SOS analytics
  "region/", // jeep region queries
];

function isSilentUrl(args) {
  const url = typeof args === "string" ? args : (args?.url ?? "");
  return SILENT_PATTERNS.some((p) => url.includes(p));
}

// ── Raw fetch — token attachment only ────────────────────────────────────────
const rawBaseQuery = fetchBaseQuery({
  baseUrl: import.meta.env.VITE_API_BASE_URL,
  prepareHeaders: (headers) => {
    const token = getAccessToken();
    if (token) headers.set("Authorization", `Bearer ${token}`);
    return headers;
  },
});

// ── Wrapper — full error handling mirroring api.js interceptors ──────────────
const baseQueryWithErrorHandling = async (args, api, extraOptions) => {
  let result = await rawBaseQuery(args, api, extraOptions);

  // 401 → try refresh → retry
  if (result.error?.status === 401) {
    const refreshToken = getRefreshToken();

    if (refreshToken) {
      const refreshResult = await rawBaseQuery(
        { url: "/auth/refresh-token", method: "POST", body: { refreshToken } },
        api,
        extraOptions,
      );

      if (refreshResult.data) {
        setTokens({
          accessToken: refreshResult.data.data?.accessToken,
          refreshToken: refreshResult.data.data?.refreshToken,
        });
        // Retry original with new token
        result = await rawBaseQuery(args, api, extraOptions);
      } else {
        clearTokens();
        window.location.href = "/auth/login";
      }
    } else {
      clearTokens();
      window.location.href = "/auth/login";
    }
  }

  // 403 → error page (silent routes just return the error, no page redirect)
  if (result.error?.status === 403 && !isSilentUrl(args)) {
    api.dispatch(
      setError({
        status: 403,
        title: "Access Denied",
        message: "You do not have permission to access this resource.",
      }),
    );
  }

  // 404 → error page (only non-list, non-search, non-silent endpoints)
  if (result.error?.status === 404) {
    const url = typeof args === "string" ? args : (args?.url ?? "");
    const isList =
      url.includes("?") || url.includes("trending") || url.includes("saved");
    if (!isList && !isSilentUrl(args)) {
      api.dispatch(
        setError({
          status: 404,
          title: "Not Found",
          message: "The requested resource could not be found.",
        }),
      );
    }
  }

  // 500+ → error page
  if (result.error?.status >= 500) {
    api.dispatch(
      setError({
        status: 500,
        title: "Server Error",
        message: "Something went wrong. Please try again.",
      }),
    );
  }

  return result;
};

// ── Create base API ───────────────────────────────────────────────────────────
export const baseApi = createApi({
  reducerPath: "api",

  baseQuery: baseQueryWithErrorHandling,

  // 5 minutes cache — back navigation within this window = instant, no refetch
  keepUnusedDataFor: 300,

  // Tag types for cache invalidation.
  // Add a tag here when a new feature module is created.
  tagTypes: [
    "Places",
    "Hotels",
    "Jeeps",
    "SavedPlaces",
    "SavedHotels",
    "SavedJeeps",
    "SOS",
    "AdminSOS",
    "Conversations",
    "Messages",
    "MessagesCount",
    "LostReports",
    "FoundReports",
    "LostClaims",
    "FoundClaims",
    "ResolvedCases",
    "AdminLostReports",
    "AdminFoundReports",
    "AdminLostClaims",
    "AdminFoundClaims",
    "AdminResolvedCases",
    "Notifications",
    "NotificationsCount", // ✅ ADD
    "AdminNotifications",
    "Users",
    "Drivers",
    "Dashboard",
    "Weather",
    "JeepDrivers",
    "Profile",
  ],

  endpoints: () => ({}),
});
