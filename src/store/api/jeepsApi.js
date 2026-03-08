// src/store/api/jeepsApi.js
import { baseApi } from "./baseApi";

function buildQuery(params) {
  const q = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      q.set(key, String(value));
    }
  });
  return q.toString();
}

export const jeepsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // ─────────────────────────────────────────────────────────────────────────
    // USER ENDPOINTS  (/api/jeep/...)
    // Auth: required (user must be logged in)
    // ─────────────────────────────────────────────────────────────────────────

    getTrendingJeeps: builder.query({
      query: (limit = 10) => `/jeep/trending?limit=${limit}`,
      providesTags: [{ type: "Jeeps", id: "TRENDING" }],
    }),

    getJeeps: builder.query({
      query: (params = {}) => {
        const {
          search,
          region,
          isAvailable,
          sortBy = "created_at",
          order = "desc",
          page = 1,
          limit = 20,
        } = params;
        const built = { search, region, sortBy, order, page, limit };
        if (isAvailable !== undefined) built.isAvailable = isAvailable;
        return `/jeep?${buildQuery(built)}`;
      },
      providesTags: (result) =>
        result?.data
          ? [
              ...result.data.map(({ id }) => ({ type: "Jeeps", id })),
              { type: "Jeeps", id: "LIST" },
            ]
          : [{ type: "Jeeps", id: "LIST" }],
    }),

    getJeepsByRegion: builder.query({
      query: (region) => `/jeep/region/${region}`,
      providesTags: (result, error, region) => [
        { type: "Jeeps", id: `REGION_${region}` },
      ],
    }),

    getJeepById: builder.query({
      query: (jeepId) => `/jeep/${jeepId}`,
      providesTags: (result, error, jeepId) => [{ type: "Jeeps", id: jeepId }],
    }),

    getSavedJeeps: builder.query({
      query: ({ page = 1, limit = 20 } = {}) =>
        `/jeep/saved/all?page=${page}&limit=${limit}`,
      providesTags: ["SavedJeeps"],
    }),

    saveJeep: builder.mutation({
      query: (jeepId) => ({ url: `/jeep//${jeepId}/save`, method: "POST" }),
      invalidatesTags: (result, error, jeepId) => [
        "SavedJeeps",
        { type: "Jeeps", id: jeepId },
        { type: "Jeeps", id: "LIST" },
      ],
    }),

    unsaveJeep: builder.mutation({
      query: (jeepId) => ({ url: `/jeep/${jeepId}/save`, method: "DELETE" }),
      invalidatesTags: (result, error, jeepId) => [
        "SavedJeeps",
        { type: "Jeeps", id: jeepId },
        { type: "Jeeps", id: "LIST" },
      ],
    }),

    // ─────────────────────────────────────────────────────────────────────────
    // ADMIN / POLICE ENDPOINTS — DRIVERS  (/api/police/jeep/drivers/...)
    // Auth: admin | superadmin | police
    // ─────────────────────────────────────────────────────────────────────────

    getAdminDrivers: builder.query({
      query: (params = {}) => {
        const {
          search,
          sortBy = "created_at",
          order = "desc",
          page = 1,
          limit = 20,
        } = params;
        return `/police/jeep/drivers?${buildQuery({ search, sortBy, order, page, limit })}`;
      },
      providesTags: (result) =>
        result?.data
          ? [
              ...result.data.map(({ id }) => ({ type: "JeepDrivers", id })),
              { type: "JeepDrivers", id: "LIST" },
            ]
          : [{ type: "JeepDrivers", id: "LIST" }],
    }),

    getAdminDriverById: builder.query({
      query: ({ driverId, includeJeeps = true }) =>
        `/police/jeep/drivers/${driverId}?includeJeeps=${includeJeeps}`,
      providesTags: (result, error, { driverId }) => [
        { type: "JeepDrivers", id: driverId },
      ],
    }),

    createDriver: builder.mutation({
      query: (body) => ({ url: "/police/jeep/drivers", method: "POST", body }),
      invalidatesTags: [{ type: "JeepDrivers", id: "LIST" }],
    }),

    updateDriver: builder.mutation({
      query: ({ driverId, body }) => ({
        url: `/police/jeep/drivers/${driverId}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: (result, error, { driverId }) => [
        { type: "JeepDrivers", id: driverId },
        { type: "JeepDrivers", id: "LIST" },
      ],
    }),

    updateDriverActiveStatus: builder.mutation({
      query: ({ driverId, isActive }) => ({
        url: `/police/jeep/drivers/${driverId}/status`,
        method: "PATCH",
        body: { isActive },
      }),
      invalidatesTags: (result, error, { driverId }) => [
        { type: "JeepDrivers", id: driverId },
        { type: "JeepDrivers", id: "LIST" },
      ],
    }),

    deleteDriver: builder.mutation({
      query: (driverId) => ({
        url: `/police/jeep/drivers/${driverId}`,
        method: "DELETE",
      }),
      invalidatesTags: (result, error, driverId) => [
        { type: "JeepDrivers", id: driverId },
        { type: "JeepDrivers", id: "LIST" },
      ],
    }),

    getDriverAuditHistory: builder.query({
      query: ({ driverId, limit = 50 }) =>
        `/police/jeep/drivers/${driverId}/audit?limit=${limit}`,
    }),

    // ─────────────────────────────────────────────────────────────────────────
    // ADMIN / POLICE ENDPOINTS — JEEPS  (/api/police/jeep/jeeps/...)
    // Auth: admin | superadmin | police
    // ─────────────────────────────────────────────────────────────────────────

    getAdminJeeps: builder.query({
      query: (params = {}) => {
        const {
          search,
          region,
          sortBy = "created_at",
          order = "desc",
          page = 1,
          limit = 20,
        } = params;
        const built = { search, region, sortBy, order, page, limit };
        // Boolean filters: use if-statement, not &&-spread
        if (params.isActive !== undefined) built.isActive = params.isActive;
        if (params.isAvailable !== undefined)
          built.isAvailable = params.isAvailable;
        return `/police/jeep/jeeps?${buildQuery(built)}`;
      },
      providesTags: (result) =>
        result?.data
          ? [
              ...result.data.map(({ id }) => ({ type: "Jeeps", id })),
              { type: "Jeeps", id: "ADMIN_LIST" },
            ]
          : [{ type: "Jeeps", id: "ADMIN_LIST" }],
    }),

    getAdminJeepById: builder.query({
      query: (jeepId) => `/police/jeep/jeeps/${jeepId}`,
      providesTags: (result, error, jeepId) => [{ type: "Jeeps", id: jeepId }],
    }),

    // POST /police/jeep/jeeps — jeep + new driver (multipart)
    createJeepWithNewDriver: builder.mutation({
      query: (formData) => ({
        url: "/police/jeep/jeeps",
        method: "POST",
        body: formData,
      }),
      invalidatesTags: [
        { type: "Jeeps", id: "ADMIN_LIST" },
        { type: "JeepDrivers", id: "LIST" },
      ],
    }),

    // POST /police/jeep/jeeps/with-driver — jeep + existing driverId (multipart)
    createJeepWithExistingDriver: builder.mutation({
      query: (formData) => ({
        url: "/police/jeep/jeeps/with-driver",
        method: "POST",
        body: formData,
      }),
      invalidatesTags: [{ type: "Jeeps", id: "ADMIN_LIST" }],
    }),

    updateJeep: builder.mutation({
      query: ({ jeepId, formData }) => ({
        url: `/police/jeep/jeeps/${jeepId}`,
        method: "PATCH",
        body: formData,
      }),
      invalidatesTags: (result, error, { jeepId }) => [
        { type: "Jeeps", id: jeepId },
        { type: "Jeeps", id: "ADMIN_LIST" },
      ],
    }),

    updateJeepAvailability: builder.mutation({
      query: ({ jeepId, isAvailable }) => ({
        url: `/police/jeep/jeeps/${jeepId}/availability`,
        method: "PATCH",
        body: { isAvailable },
      }),
      invalidatesTags: (result, error, { jeepId }) => [
        { type: "Jeeps", id: jeepId },
        { type: "Jeeps", id: "ADMIN_LIST" },
      ],
    }),

    updateJeepActiveStatus: builder.mutation({
      query: ({ jeepId, isActive }) => ({
        url: `/police/jeep/jeeps/${jeepId}/status`,
        method: "PATCH",
        body: { isActive },
      }),
      invalidatesTags: (result, error, { jeepId }) => [
        { type: "Jeeps", id: jeepId },
        { type: "Jeeps", id: "ADMIN_LIST" },
      ],
    }),

    deleteJeep: builder.mutation({
      query: (jeepId) => ({
        url: `/police/jeep/jeeps/${jeepId}`,
        method: "DELETE",
      }),
      invalidatesTags: (result, error, jeepId) => [
        { type: "Jeeps", id: jeepId },
        { type: "Jeeps", id: "ADMIN_LIST" },
        { type: "Jeeps", id: "LIST" },
      ],
    }),

    getJeepAuditHistory: builder.query({
      query: ({ jeepId, limit = 50 }) =>
        `/police/jeep/jeeps/${jeepId}/audit?limit=${limit}`,
    }),
  }),
});

export const {
  // User
  useGetTrendingJeepsQuery,
  useGetJeepsQuery,
  useGetJeepsByRegionQuery,
  useGetJeepByIdQuery,
  useGetSavedJeepsQuery,
  useSaveJeepMutation,
  useUnsaveJeepMutation,
  // Admin - drivers
  useGetAdminDriversQuery,
  useGetAdminDriverByIdQuery,
  useCreateDriverMutation,
  useUpdateDriverMutation,
  useUpdateDriverActiveStatusMutation,
  useDeleteDriverMutation,
  useGetDriverAuditHistoryQuery,
  // Admin - jeeps
  useGetAdminJeepsQuery,
  useGetAdminJeepByIdQuery,
  useCreateJeepWithNewDriverMutation,
  useCreateJeepWithExistingDriverMutation,
  useUpdateJeepMutation,
  useUpdateJeepAvailabilityMutation,
  useUpdateJeepActiveStatusMutation,
  useDeleteJeepMutation,
  useGetJeepAuditHistoryQuery,
} = jeepsApi;
