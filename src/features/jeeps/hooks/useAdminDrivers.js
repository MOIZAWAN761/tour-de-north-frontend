// src/features/jeeps/hooks/useAdminDrivers.js
import { useState, useCallback, useDeferredValue, useRef } from "react";
import {
  useGetAdminDriversQuery,
  useCreateDriverMutation,
  useUpdateDriverMutation,
  useUpdateDriverActiveStatusMutation,
  useDeleteDriverMutation,
} from "@/store/api/jeepsApi";
import { toast } from "sonner";

const DEFAULT_FILTERS = {
  search: "",
  sortBy: "created_at",
  order: "desc",
  page: 1,
  limit: 20,
};

export function useAdminDrivers() {
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const deferredSearch = useDeferredValue(filters.search);

  const queryParams = {
    ...(deferredSearch && { search: deferredSearch }),
    sortBy: filters.sortBy,
    order: filters.order,
    page: filters.page,
    limit: filters.limit,
  };

  const { data, isLoading, isFetching, isError } =
    useGetAdminDriversQuery(queryParams);

  // Stable data ref
  const lastDataRef = useRef(data);
  if (data) lastDataRef.current = data;
  const stableData = data ?? lastDataRef.current;

  const drivers = stableData?.data ?? [];
  const pagination = stableData?.pagination ?? {
    total: 0,
    page: 1,
    limit: 20,
    totalPages: 0,
  };

  const [createDriver, { isLoading: isCreating }] = useCreateDriverMutation();
  const [updateDriver, { isLoading: isUpdating }] = useUpdateDriverMutation();
  const [updateActiveStatus, { isLoading: isUpdatingActive }] =
    useUpdateDriverActiveStatusMutation();
  const [deleteDriver, { isLoading: isDeleting }] = useDeleteDriverMutation();

  const handleSearch = useCallback(
    (v) => setFilters((f) => ({ ...f, search: v, page: 1 })),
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

  const handleCreate = useCallback(
    async (body) => {
      const result = await createDriver(body).unwrap();
      toast.success("Driver created successfully");
      return result;
    },
    [createDriver],
  );

  const handleUpdate = useCallback(
    async (driverId, body) => {
      await updateDriver({ driverId, body }).unwrap();
      toast.success("Driver updated successfully");
    },
    [updateDriver],
  );

  const handleActiveToggle = useCallback(
    async (driverId, isActive) => {
      await updateActiveStatus({ driverId, isActive }).unwrap();
      toast.success(isActive ? "Driver activated" : "Driver deactivated");
    },
    [updateActiveStatus],
  );

  const handleDelete = useCallback(
    async (driverId) => {
      await deleteDriver(driverId).unwrap();
      toast.success("Driver deleted");
    },
    [deleteDriver],
  );

  const hasActiveFilters = Boolean(
    filters.search || filters.sortBy !== "created_at",
  );

  return {
    drivers,
    pagination,
    filters,
    isLoading,
    isFetching,
    isError,
    hasActiveFilters,
    isCreating,
    isUpdating,
    isDeleting,
    isUpdatingActive,
    handleSearch,
    handleSort,
    handlePage,
    handleClearFilters,
    handleCreate,
    handleUpdate,
    handleActiveToggle,
    handleDelete,
  };
}
