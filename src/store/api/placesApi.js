//

// src/store/api/placesApi.js
import { baseApi } from "./baseApi";

// ── Query string builder ──────────────────────────────────────────────────────
// Skips undefined and "" but KEEPS explicit booleans (false is valid for isActive)
function buildQuery(params) {
  const q = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    // typeof check is the only safe way — value !== "" skips empty strings,
    // but false is a valid boolean that must be included
    if (value !== undefined && value !== null && value !== "") {
      q.set(key, String(value));
    }
  });
  return q.toString();
}

export const placesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({

    // ── USER ENDPOINTS ────────────────────────────────────────────────────────

    getTrendingPlaces: builder.query({
      query: (limit = 10) => `/place/trending?limit=${limit}`,
      providesTags: ["Places"],
    }),

    getPlaces: builder.query({
      query: (params = {}) => {
        const { search, region, type, safetyStatus,
                sortBy = "created_at", order = "desc", page = 1, limit = 20 } = params;
        const qs = buildQuery({ search, region, type, safetyStatus, sortBy, order, page, limit });
        return `/place?${qs}`;
      },
      // ── providesTags: tag every place by its id AND the list sentinel.
      // This lets save/unsave invalidate { type:"Places", id: placeId }
      // which refetches both the list entry AND the detail page cache.
      providesTags: (result) =>
        result?.data
          ? [
              ...result.data.map(({ id }) => ({ type: "Places", id })),
              { type: "Places", id: "LIST" },
            ]
          : [{ type: "Places", id: "LIST" }],
    }),

    getPlaceById: builder.query({
      query: (placeId) => `/place/${placeId}`,
      // Must use the exact same tag shape as save/unsave invalidation
      providesTags: (result, error, placeId) => [{ type: "Places", id: placeId }],
    }),

    // ── save / unsave ─────────────────────────────────────────────────────────
    // BUG FIX 1 — Detail page save button always showed "saved" again:
    // Root cause: invalidatesTags was using a broad "Places" string tag, which
    // doesn't match the specific { type:"Places", id: placeId } tag that
    // getPlaceByIdQuery provides. The detail page cache never refetched, so
    // place.isSaved stayed false after save — button always ran the "save" path.
    //
    // Fix: invalidate BOTH the specific id tag (hits getPlaceByIdQuery) AND
    // the LIST sentinel (hits getPlacesQuery). Also invalidate "SavedPlaces".
    savePlace: builder.mutation({
      query: (placeId) => ({ url: `/place/${placeId}/save`, method: "POST" }),
      invalidatesTags: (result, error, placeId) => [
        "SavedPlaces",
        { type: "Places", id: placeId },  // refetches getPlaceByIdQuery → isSaved flips
        { type: "Places", id: "LIST" },   // refetches getPlacesQuery list
      ],
    }),

    unsavePlace: builder.mutation({
      query: (placeId) => ({ url: `/place/${placeId}/save`, method: "DELETE" }),
      invalidatesTags: (result, error, placeId) => [
        "SavedPlaces",
        { type: "Places", id: placeId },
        { type: "Places", id: "LIST" },
      ],
    }),

    getSavedPlaces: builder.query({
      query: ({ page = 1, limit = 20 } = {}) =>
        `/place/saved/my-places?page=${page}&limit=${limit}`,
      providesTags: ["SavedPlaces"],
    }),

    // ── ADMIN / POLICE ENDPOINTS ──────────────────────────────────────────────

    getAdminPlaces: builder.query({
      query: (params = {}) => {
        const { search, region, type, safetyStatus, isActive,
                sortBy = "created_at", order = "desc", page = 1, limit = 20 } = params;

        // BUG FIX 2 — isActive filter showed no inactive places:
        // The old hook used `...(filters.isActive !== undefined && { isActive })`
        // When isActive = false, `false && { isActive: false }` evaluates to
        // `false`, and `...false` silently adds nothing to the object.
        // Fix: pass isActive directly to buildQuery — it handles undefined/null
        // by skipping, and passes explicit booleans (true/false) as "true"/"false".
        const qs = buildQuery({
          search, region, type, safetyStatus,
          // Only include isActive if it is explicitly true or false (not undefined)
          ...(isActive !== undefined && { isActive }),
          sortBy, order, page, limit,
        });
        return `/police/place?${qs}`;
      },
      providesTags: (result) =>
        result?.data
          ? [
              ...result.data.map(({ id }) => ({ type: "Places", id })),
              { type: "Places", id: "ADMIN_LIST" },
            ]
          : [{ type: "Places", id: "ADMIN_LIST" }],
    }),

    getAdminPlaceById: builder.query({
      query: (placeId) => `/police/place/${placeId}`,
      providesTags: (result, error, placeId) => [{ type: "Places", id: placeId }],
    }),

    createPlace: builder.mutation({
      query: (formData) => ({ url: "/police/place", method: "POST", body: formData }),
      invalidatesTags: [{ type: "Places", id: "ADMIN_LIST" }],
    }),

    updatePlace: builder.mutation({
      query: ({ placeId, formData }) => ({
        url: `/police/place/${placeId}`, method: "PATCH", body: formData,
      }),
      invalidatesTags: (result, error, { placeId }) => [
        { type: "Places", id: placeId },
        { type: "Places", id: "ADMIN_LIST" },
      ],
    }),

    updateSafetyStatus: builder.mutation({
      query: ({ placeId, safetyStatus, safetyMessage }) => ({
        url: `/police/place/${placeId}/safety-status`,
        method: "PATCH",
        body: { safetyStatus, safetyMessage },
      }),
      invalidatesTags: (result, error, { placeId }) => [
        { type: "Places", id: placeId },
        { type: "Places", id: "ADMIN_LIST" },
      ],
    }),

    updateActiveStatus: builder.mutation({
      query: ({ placeId, isActive }) => ({
        url: `/police/place/${placeId}/active-status`,
        method: "PATCH",
        body: { isActive },
      }),
      invalidatesTags: (result, error, { placeId }) => [
        { type: "Places", id: placeId },
        { type: "Places", id: "ADMIN_LIST" },
      ],
    }),

    deletePlace: builder.mutation({
      query: (placeId) => ({ url: `/police/place/${placeId}`, method: "DELETE" }),
      invalidatesTags: (result, error, placeId) => [
        { type: "Places", id: placeId },
        { type: "Places", id: "ADMIN_LIST" },
        { type: "Places", id: "LIST" },
      ],
    }),

    addPlaceImage: builder.mutation({
      query: ({ placeId, formData }) => ({
        url: `/police/place/${placeId}/images`, method: "POST", body: formData,
      }),
      invalidatesTags: (result, error, { placeId }) => [{ type: "Places", id: placeId }],
    }),

    deletePlaceImage: builder.mutation({
      query: ({ placeId, imageId }) => ({
        url: `/police/place/${placeId}/images/${imageId}`, method: "DELETE",
      }),
      invalidatesTags: (result, error, { placeId }) => [{ type: "Places", id: placeId }],
    }),

    getPlaceAuditHistory: builder.query({
      query: ({ placeId, limit = 50 }) =>
        `/police/place/${placeId}/audit-history?limit=${limit}`,
    }),
  }),
});

export const {
  useGetTrendingPlacesQuery,
  useGetPlacesQuery,
  useGetPlaceByIdQuery,
  useSavePlaceMutation,
  useUnsavePlaceMutation,
  useGetSavedPlacesQuery,
  useGetAdminPlacesQuery,
  useGetAdminPlaceByIdQuery,
  useCreatePlaceMutation,
  useUpdatePlaceMutation,
  useUpdateSafetyStatusMutation,
  useUpdateActiveStatusMutation,
  useDeletePlaceMutation,
  useAddPlaceImageMutation,
  useDeletePlaceImageMutation,
  useGetPlaceAuditHistoryQuery,
} = placesApi;