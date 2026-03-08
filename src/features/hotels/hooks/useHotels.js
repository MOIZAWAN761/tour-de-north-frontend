// src/features/hotels/hooks/useHotels.js
import { useState, useCallback, useDeferredValue, useRef } from "react";
import {
  useGetHotelsQuery,
  useSaveHotelMutation,
  useUnsaveHotelMutation,
} from "@/store/api/hotelsApi";
import { toast } from "sonner";

const DEFAULT_FILTERS = {
  search: "",
  region: "",
  isAllSeason: undefined,
  sortBy: "created_at",
  order: "desc",
  page: 1,
  limit: 20,
};

export function useHotels() {
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const deferredSearch = useDeferredValue(filters.search);

  const queryParams = {
    ...(deferredSearch && { search: deferredSearch }),
    ...(filters.region && { region: filters.region }),
    sortBy: filters.sortBy,
    order: filters.order,
    page: filters.page,
    limit: filters.limit,
  };
  if (filters.isAllSeason !== undefined)
    queryParams.isAllSeason = filters.isAllSeason;

  const { data, isLoading, isFetching, isError } =
    useGetHotelsQuery(queryParams);

  // Stable data ref — prevents empty flash on filter change
  const lastDataRef = useRef(data);
  if (data) lastDataRef.current = data;
  const stableData = data ?? lastDataRef.current;

  const hotels = stableData?.data ?? [];
  const pagination = stableData?.pagination ?? {
    total: 0,
    page: 1,
    limit: 20,
    totalPages: 0,
  };

  const [saveHotel] = useSaveHotelMutation();
  const [unsaveHotel] = useUnsaveHotelMutation();

  const handleSearch = useCallback(
    (v) => setFilters((f) => ({ ...f, search: v, page: 1 })),
    [],
  );
  const handleFilter = useCallback(
    (k, v) => setFilters((f) => ({ ...f, [k]: v, page: 1 })),
    [],
  );
  const handleSort = useCallback(
    (s, o) => setFilters((f) => ({ ...f, sortBy: s, order: o, page: 1 })),
    [],
  );
  const handlePage = useCallback(
    (p) => setFilters((f) => ({ ...f, page: p })),
    [],
  );
  const handleClearFilters = useCallback(() => setFilters(DEFAULT_FILTERS), []);

  const handleSave = useCallback(
    async (hotelId) => {
      try {
        await saveHotel(hotelId).unwrap();
        toast.success("Hotel saved!");
      } catch (err) {
        if (err?.data?.alreadySaved) toast.info("Already saved");
        else toast.error("Failed to save hotel");
      }
    },
    [saveHotel],
  );

  const handleUnsave = useCallback(
    async (hotelId) => {
      try {
        await unsaveHotel(hotelId).unwrap();
        toast.success("Removed from saved");
      } catch {
        toast.error("Failed to remove");
      }
    },
    [unsaveHotel],
  );

  const hasActiveFilters = Boolean(
    filters.search ||
    filters.region ||
    filters.isAllSeason !== undefined ||
    filters.sortBy !== "created_at",
  );

  return {
    hotels,
    pagination,
    filters,
    isLoading,
    isFetching,
    isError,
    hasActiveFilters,
    handleSearch,
    handleFilter,
    handleSort,
    handlePage,
    handleClearFilters,
    handleSave,
    handleUnsave,
  };
}
