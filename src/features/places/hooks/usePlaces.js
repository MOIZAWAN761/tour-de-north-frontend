//


// src/features/places/hooks/usePlaces.js
import { useState, useCallback, useDeferredValue, useRef } from "react";
import {
  useGetPlacesQuery,
  useSavePlaceMutation,
  useUnsavePlaceMutation,
} from "@/store/api/placesApi";
import { toast } from "sonner";

const DEFAULT_FILTERS = {
  search: "",
  region: "",
  type: "",
  safetyStatus: "",
  sortBy: "created_at",
  order: "desc",
  page: 1,
  limit: 20,
};

export function usePlaces() {
  const [filters, setFilters] = useState(DEFAULT_FILTERS);

  const deferredSearch = useDeferredValue(filters.search);

  const queryParams = {
    ...(deferredSearch       && { search:       deferredSearch }),
    ...(filters.region       && { region:       filters.region }),
    ...(filters.type         && { type:         filters.type }),
    ...(filters.safetyStatus && { safetyStatus: filters.safetyStatus }),
    sortBy: filters.sortBy,
    order:  filters.order,
    page:   filters.page,
    limit:  filters.limit,
  };

  const { data, isLoading, isFetching, isError } = useGetPlacesQuery(queryParams);

  // ── BUG FIX 3 — Empty screen when changing filters ───────────────────────
  // When filters change, RTK creates a new cache key. `data` becomes undefined
  // for the new key before the fetch resolves. `isLoading` stays false (it's
  // only true on the very first mount). So `places = []` and `isLoading = false`
  // briefly → the empty state renders, cards vanish, then reappear. Very jarring.
  //
  // Fix: keep a ref to the last successful data. While isFetching and the new
  // cache key is empty, serve the stale data instead of []. This means cards
  // stay visible (dimmed via opacity-50 in the grid) until fresh data arrives.
  const lastDataRef = useRef(data);
  if (data) lastDataRef.current = data;
  const stableData = data ?? lastDataRef.current;

  const places     = stableData?.data       ?? [];
  const pagination = stableData?.pagination ?? { total: 0, page: 1, limit: 20, totalPages: 0 };

  const [savePlace]   = useSavePlaceMutation();
  const [unsavePlace] = useUnsavePlaceMutation();

  // ── Filter setters ────────────────────────────────────────────────────────
  const handleSearch       = useCallback((value)         => setFilters(f => ({ ...f, search: value, page: 1 })), []);
  const handleFilter       = useCallback((key, value)    => setFilters(f => ({ ...f, [key]: value, page: 1 })), []);
  const handleSort         = useCallback((sortBy, order) => setFilters(f => ({ ...f, sortBy, order, page: 1 })), []);
  const handlePage         = useCallback((page)          => setFilters(f => ({ ...f, page })), []);
  const handleClearFilters = useCallback(() => setFilters(DEFAULT_FILTERS), []);

  // ── Save / Unsave ─────────────────────────────────────────────────────────
  const handleSave = useCallback(async (placeId) => {
    try {
      await savePlace(placeId).unwrap();
      toast.success("Saved!");
    } catch (err) {
      if (err?.data?.alreadySaved) toast.info("Already saved");
      else toast.error("Failed to save place");
    }
  }, [savePlace]);

  const handleUnsave = useCallback(async (placeId) => {
    try {
      await unsavePlace(placeId).unwrap();
      toast.success("Removed from saved");
    } catch {
      toast.error("Failed to remove");
    }
  }, [unsavePlace]);

  const hasActiveFilters = Boolean(
    filters.search       ||
    filters.region       ||
    filters.type         ||
    filters.safetyStatus ||
    filters.sortBy !== "created_at"
  );

  return {
    places, pagination, filters,
    isLoading, isFetching, isError, hasActiveFilters,
    handleSearch, handleFilter, handleSort, handlePage, handleClearFilters,
    handleSave, handleUnsave,
  };
}