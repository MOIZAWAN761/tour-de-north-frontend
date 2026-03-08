import {
  useGetTrendingPlacesQuery,
  useGetHomeHotelsQuery,
  useGetHomeJeepsQuery,
  useGetSavedPlacesQuery,
  useGetSavedJeepsQuery,
//   useGetLostFoundAlertQuery,
} from "@/store/api/homeApi";

/**
 * useHomeData
 *
 * Single hook for the entire home page.
 * Calls all RTK Query hooks and returns normalized data.
 *
 * RTK Query handles:
 *   - Caching (5 min) — back navigation = instant, no refetch
 *   - Deduplication — multiple components safe to call this
 *   - Background refetch — stale data auto-refreshes
 *   - Error routing — 401/403/500 handled in baseApi
 *
 * Components just destructure what they need:
 *   const { trendingPlaces, isLoading } = useHomeData()
 */
export function useHomeData() {
  const places = useGetTrendingPlacesQuery(6);
  const hotels = useGetHomeHotelsQuery();
  const jeeps = useGetHomeJeepsQuery();
  const savedPlaces = useGetSavedPlacesQuery(4);
  const savedJeeps = useGetSavedJeepsQuery(4);
//   const lostFound = useGetLostFoundAlertQuery(3);

  // Any query still loading
  const isLoading =
    places.isLoading ||
    hotels.isLoading ||
    jeeps.isLoading ||
    savedPlaces.isLoading 
    // lostFound.isLoading;

  // Any query errored
  const isError = places.isError || hotels.isError || jeeps.isError;

  return {
    // ── Data ──────────────────────────────────────────────
    trendingPlaces: places.data?.data ?? [],
    hotels: hotels.data?.data ?? [],
    jeeps: jeeps.data?.data ?? [],
    savedPlaces: savedPlaces.data?.data ?? [],
    savedJeeps: savedJeeps.data?.data ?? [],
      // lostFoundAlerts: lostFound.data?.data ?? [],
    

    // ── Counts for badges ─────────────────────────────────
    // lostFoundCount: lostFound.data?.data?.length ?? 0,

    // ── States ────────────────────────────────────────────
    isLoading,
    isError,

    // ── Individual loading states for granular skeletons ──
    placesLoading: places.isLoading,
    hotelsLoading: hotels.isLoading,
    jeepsLoading: jeeps.isLoading,
    savedLoading: savedPlaces.isLoading || savedJeeps.isLoading,
    // lostFoundLoading: lostFound.isLoading,
  };
}
