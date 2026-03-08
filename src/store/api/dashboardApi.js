import { baseApi } from "@/store/api/baseApi";

/**
 * dashboardApi
 *
 * All endpoints map to REAL backend routes only.
 *
 * SOS status values from backend: responding | resolved | cancelled
 * "Pending/unacknowledged" SOS = no status filter, exclude resolved/cancelled
 * We fetch all non-resolved SOS and filter client-side in useDashboardData.
 */
export const dashboardApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // ── SOS ──────────────────────────────────────────────────────────────

    /**
     * Active SOS queue
     * GET /api/police/sos?sortBy=createdAt&order=desc&limit=50
     *
     * Backend valid status values: responding | resolved | cancelled
     * "Active" = everything that is NOT resolved and NOT cancelled.
     * We fetch all and filter in useDashboardData.
     */
    getSosQueue: builder.query({
      query: () => "/police/sos?sortBy=createdAt&order=desc&limit=50",
      providesTags: ["SOS"],
      pollingInterval: 30000,
    }),

    // Acknowledge SOS
    // POST /api/police/sos/:sosId/acknowledge
    acknowledgeSos: builder.mutation({
      query: (sosId) => ({
        url: `/police/sos/${sosId}/acknowledge`,
        method: "POST",
      }),
      invalidatesTags: ["SOS"],
    }),

    // Resolve SOS
    // PATCH /api/police/sos/:sosId/resolve
    // Body: resolutionType (required), resolutionNotes (optional)
    resolveSos: builder.mutation({
      query: ({ sosId, resolutionType, resolutionNotes }) => ({
        url: `/police/sos/${sosId}/resolve`,
        method: "PATCH",
        body: { resolutionType, ...(resolutionNotes && { resolutionNotes }) },
      }),
      invalidatesTags: ["SOS"],
    }),

    // SOS analytics — superadmin only
    // GET /api/police/sos/analytics/statistics
    getSosAnalytics: builder.query({
      query: (params = {}) => {
        const q = new URLSearchParams(params).toString();
        return `/police/sos/analytics/statistics${q ? `?${q}` : ""}`;
      },
      providesTags: ["SOS"],
    }),

    // ── Content counts ────────────────────────────────────────────────────
    // Strategy: fetch limit=1, read pagination.total
    // These hit admin-protected routes so token must be attached by baseApi

    // GET /api/police/place?limit=1
    getPlacesCount: builder.query({
      query: () => "/police/place?limit=1",
      providesTags: ["Places"],
    }),

    // GET /api/police/hotel?limit=1
    getHotelsCount: builder.query({
      query: () => "/police/hotel?limit=1",
      providesTags: ["Hotels"],
    }),

    // GET /api/police/jeep/jeeps?limit=1
    getJeepsCount: builder.query({
      query: () => "/police/jeep/jeeps?limit=1",
      providesTags: ["Jeeps"],
    }),

    // ── Lost & Found statistics ───────────────────────────────────────────
    // GET /api/police/lost-and-found/statistics
    getLostFoundStats: builder.query({
      query: () => "/police/lost-and-found/statistics",
      providesTags: ["LostFound"],
    }),

    // ── User counts (superadmin only) ─────────────────────────────────────
    // GET /api/police/profiles?limit=1
    getUsersCount: builder.query({
      query: () => "/police/profiles?limit=1",
      providesTags: ["Users"],
    }),

    // GET /api/police/profiles?role=admin&limit=1
    getAdminCount: builder.query({
      query: () => "/police/profiles?role=admin&limit=1",
      providesTags: ["Users"],
    }),

    // GET /api/police/profiles?role=police&limit=1
    getPoliceCount: builder.query({
      query: () => "/police/profiles?role=police&limit=1",
      providesTags: ["Users"],
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetSosQueueQuery,
  useAcknowledgeSosMutation,
  useResolveSosMutation,
  useGetSosAnalyticsQuery,
  useGetPlacesCountQuery,
  useGetHotelsCountQuery,
  useGetJeepsCountQuery,
  useGetLostFoundStatsQuery,
  useGetUsersCountQuery,
  useGetAdminCountQuery,
  useGetPoliceCountQuery,
} = dashboardApi;
