// src/store/api/hotelsApi.js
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

export const hotelsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // ── USER ENDPOINTS ────────────────────────────────────────────────────────

    getTrendingHotels: builder.query({
      query: (limit = 10) => `/hotel/trending?limit=${limit}`,
      providesTags: ["Hotels"],
    }),

    getHotels: builder.query({
      query: (params = {}) => {
        const {
          search,
          region,
          isAllSeason,
          sortBy = "created_at",
          order = "desc",
          page = 1,
          limit = 20,
        } = params;
        const qs = buildQuery({
          search,
          region,
          isAllSeason,
          sortBy,
          order,
          page,
          limit,
        });
        return `/hotel?${qs}`;
      },
      providesTags: (result) =>
        result?.data
          ? [
              ...result.data.map(({ id }) => ({ type: "Hotels", id })),
              { type: "Hotels", id: "LIST" },
            ]
          : [{ type: "Hotels", id: "LIST" }],
    }),

    getHotelById: builder.query({
      query: (hotelId) => `/hotel/${hotelId}`,
      providesTags: (result, error, hotelId) => [
        { type: "Hotels", id: hotelId },
      ],
    }),

    // Hotels near a specific place — called from PlaceDetailPage "Hotels" button
    getNearbyHotels: builder.query({
      query: ({ placeId, radius = 10 }) =>
        `/hotel/near/place/${placeId}?radius=${radius}`,
      providesTags: (result, error, { placeId }) => [
        { type: "Hotels", id: `NEARBY_${placeId}` },
      ],
    }),

    saveHotel: builder.mutation({
      query: (hotelId) => ({ url: `/hotel/${hotelId}/save`, method: "POST" }),
      invalidatesTags: (result, error, hotelId) => [
        "SavedHotels",
        { type: "Hotels", id: hotelId },
        { type: "Hotels", id: "LIST" },
      ],
    }),

    unsaveHotel: builder.mutation({
      query: (hotelId) => ({ url: `/hotel/${hotelId}/save`, method: "DELETE" }),
      invalidatesTags: (result, error, hotelId) => [
        "SavedHotels",
        { type: "Hotels", id: hotelId },
        { type: "Hotels", id: "LIST" },
      ],
    }),

    getSavedHotels: builder.query({
      query: ({ page = 1, limit = 20 } = {}) =>
        `/hotel/saved/my-hotels?page=${page}&limit=${limit}`,
      providesTags: ["SavedHotels"],
    }),

    // ── ADMIN / POLICE ENDPOINTS ──────────────────────────────────────────────

    getAdminHotels: builder.query({
      query: (params = {}) => {
        const {
          search,
          region,
          isAllSeason,
          isActive,
          sortBy = "created_at",
          order = "desc",
          page = 1,
          limit = 20,
        } = params;
        const built = {
          search,
          region,
          isAllSeason,
          sortBy,
          order,
          page,
          limit,
        };
        // isActive boolean fix: must use if-statement, not &&-spread
        if (isActive !== undefined) built.isActive = isActive;
        return `/police/hotel?${buildQuery(built)}`;
      },
      providesTags: (result) =>
        result?.data
          ? [
              ...result.data.map(({ id }) => ({ type: "Hotels", id })),
              { type: "Hotels", id: "ADMIN_LIST" },
            ]
          : [{ type: "Hotels", id: "ADMIN_LIST" }],
    }),

    getAdminHotelById: builder.query({
      query: (hotelId) => `/police/hotel/${hotelId}`,
      providesTags: (result, error, hotelId) => [
        { type: "Hotels", id: hotelId },
      ],
    }),

    createHotel: builder.mutation({
      query: (formData) => ({
        url: "/police/hotel",
        method: "POST",
        body: formData,
      }),
      invalidatesTags: [{ type: "Hotels", id: "ADMIN_LIST" }],
    }),

    updateHotel: builder.mutation({
      query: ({ hotelId, formData }) => ({
        url: `/police/hotel/${hotelId}`,
        method: "PATCH",
        body: formData,
      }),
      invalidatesTags: (result, error, { hotelId }) => [
        { type: "Hotels", id: hotelId },
        { type: "Hotels", id: "ADMIN_LIST" },
      ],
    }),

    updateHotelActiveStatus: builder.mutation({
      query: ({ hotelId, isActive }) => ({
        url: `/police/hotel/${hotelId}/active-status`,
        method: "PATCH",
        body: { isActive },
      }),
      invalidatesTags: (result, error, { hotelId }) => [
        { type: "Hotels", id: hotelId },
        { type: "Hotels", id: "ADMIN_LIST" },
      ],
    }),

    deleteHotel: builder.mutation({
      query: (hotelId) => ({
        url: `/police/hotel/${hotelId}`,
        method: "DELETE",
      }),
      invalidatesTags: (result, error, hotelId) => [
        { type: "Hotels", id: hotelId },
        { type: "Hotels", id: "ADMIN_LIST" },
        { type: "Hotels", id: "LIST" },
      ],
    }),

    addHotelImage: builder.mutation({
      query: ({ hotelId, formData }) => ({
        url: `/police/hotel/${hotelId}/images`,
        method: "POST",
        body: formData,
      }),
      invalidatesTags: (result, error, { hotelId }) => [
        { type: "Hotels", id: hotelId },
      ],
    }),

    deleteHotelImage: builder.mutation({
      query: ({ hotelId, imageId }) => ({
        url: `/police/hotel/${hotelId}/images/${imageId}`,
        method: "DELETE",
      }),
      invalidatesTags: (result, error, { hotelId }) => [
        { type: "Hotels", id: hotelId },
      ],
    }),

    getHotelAuditHistory: builder.query({
      query: ({ hotelId, limit = 50 }) =>
        `/police/hotel/${hotelId}/audit-history?limit=${limit}`,
    }),
  }),
});

export const {
  useGetTrendingHotelsQuery,
  useGetHotelsQuery,
  useGetHotelByIdQuery,
  useGetNearbyHotelsQuery,
  useSaveHotelMutation,
  useUnsaveHotelMutation,
  useGetSavedHotelsQuery,
  useGetAdminHotelsQuery,
  useGetAdminHotelByIdQuery,
  useCreateHotelMutation,
  useUpdateHotelMutation,
  useUpdateHotelActiveStatusMutation,
  useDeleteHotelMutation,
  useAddHotelImageMutation,
  useDeleteHotelImageMutation,
  useGetHotelAuditHistoryQuery,
} = hotelsApi;
