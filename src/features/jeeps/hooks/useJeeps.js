// src/features/jeeps/hooks/useJeeps.js
import { useState, useCallback, useDeferredValue, useRef } from "react";
import {
  useGetJeepsQuery,
  useSaveJeepMutation,
  useUnsaveJeepMutation,
} from "@/store/api/jeepsApi";
import { toast } from "sonner";

const DEFAULT_FILTERS = {
  search: "",
  region: "",
  capacity: "", // capacity bucket id e.g. "5-8"
  isAvailable: undefined,
  sortBy: "created_at",
  order: "desc",
  page: 1,
  limit: 20,
};

// Capacity bucket id → min/max
const CAPACITY_MAP = {
  "1-4": { min: 1, max: 4 },
  "5-8": { min: 5, max: 8 },
  "9-12": { min: 9, max: 12 },
  "13+": { min: 13, max: 50 },
};

export function useJeeps() {
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const deferredSearch = useDeferredValue(filters.search);

  // Build query params — backend accepts minCapacity/maxCapacity as query params
  const queryParams = {
    ...(deferredSearch && { search: deferredSearch }),
    ...(filters.region && { region: filters.region }),
    sortBy: filters.sortBy,
    order: filters.order,
    page: filters.page,
    limit: filters.limit,
  };
  if (filters.isAvailable !== undefined)
    queryParams.isAvailable = filters.isAvailable;
  if (filters.capacity) {
    const bucket = CAPACITY_MAP[filters.capacity];
    if (bucket) {
      queryParams.minCapacity = bucket.min;
      queryParams.maxCapacity = bucket.max;
    }
  }

  const { data, isLoading, isFetching, isError } =
    useGetJeepsQuery(queryParams);

  // Stable data ref — prevents empty flash on filter change
  const lastDataRef = useRef(data);
  if (data) lastDataRef.current = data;
  const stableData = data ?? lastDataRef.current;

  const jeeps = stableData?.data ?? [];
  const pagination = stableData?.pagination ?? {
    total: 0,
    page: 1,
    limit: 20,
    totalPages: 0,
  };

  const [saveJeep] = useSaveJeepMutation();
  const [unsaveJeep] = useUnsaveJeepMutation();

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
    async (jeepId) => {
      try {
        await saveJeep(jeepId).unwrap();
        toast.success("Jeep saved!");
      } catch (err) {
        if (err?.data?.alreadySaved) toast.info("Already saved");
        else toast.error("Failed to save jeep");
      }
    },
    [saveJeep],
  );

  const handleUnsave = useCallback(
    async (jeepId) => {
      try {
        await unsaveJeep(jeepId).unwrap();
        toast.success("Removed from saved");
      } catch {
        toast.error("Failed to remove");
      }
    },
    [unsaveJeep],
  );

  const hasActiveFilters = Boolean(
    filters.search ||
    filters.region ||
    filters.capacity ||
    filters.isAvailable !== undefined ||
    filters.sortBy !== "created_at",
  );

  return {
    jeeps,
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
