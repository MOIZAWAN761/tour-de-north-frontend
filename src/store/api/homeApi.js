import { baseApi } from "@/store/api/baseApi";

/**
 * homeApi
 *
 * RTK Query endpoints for the user home page.
 * Injected into baseApi — shares the same cache, same auth headers,
 * same error handling defined in baseApi.js.
 *
 * Endpoints:
 *   getTrendingPlaces   GET /place/trending
 *   getHomeHotels       GET /hotel?limit=3&isActive=true
 *   getHomeJeeps        GET /jeep?limit=3&isAvailable=true
 *   getSavedSummary     GET /place/saved/my-places + /jeep/saved/all
 *   getLostFoundAlert   GET /lost-and-found/reports?limit=3&status=active
 */
export const homeApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // Trending places for the horizontal scroll tiles
    getTrendingPlaces: builder.query({
      query: (limit = 6) => `/place/trending?limit=${limit}`,
      providesTags: ["Places"],
    }),

    // Hotels preview — 3 items max for home page
    getHomeHotels: builder.query({
      query: () => `/hotel?limit=3&isActive=true`,
      providesTags: ["Hotels"],
    }),

    // Jeeps preview — 3 items max for home page
    getHomeJeeps: builder.query({
      query: () => `/jeep?limit=3&isAvailable=true`,
      providesTags: ["Jeeps"],
    }),

    // Saved places for the "My Saved" section
    getSavedPlaces: builder.query({
      query: (limit = 4) => `/place/saved/my-places?limit=${limit}`,
      providesTags: ["SavedPlaces"],
    }),

    // Saved jeeps
    getSavedJeeps: builder.query({
      query: (limit = 4) => `/jeep/saved/all?limit=${limit}`,
      providesTags: ["SavedJeeps"],
    }),

    // // Lost & Found active reports near user region
    // getLostFoundAlert: builder.query({
    //   query: (limit = 3) =>
    //     `/lost-and-found/reports?limit=${limit}&status=active`,
    //   providesTags: ["LostFound"],
    // }),
  }),
  // Don't override existing endpoints if homeApi is imported multiple times
  overrideExisting: false,
});

export const {
  useGetTrendingPlacesQuery,
  useGetHomeHotelsQuery,
  useGetHomeJeepsQuery,
  useGetSavedPlacesQuery,
  useGetSavedJeepsQuery,
  useGetLostFoundAlertQuery,
} = homeApi;
