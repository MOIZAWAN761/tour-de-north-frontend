// src/features/jeeps/hooks/useAdminJeeps.js
import { useState, useCallback, useDeferredValue, useRef } from "react";
import {
  useGetAdminJeepsQuery,
  useCreateJeepWithNewDriverMutation,
  useCreateJeepWithExistingDriverMutation,
  useUpdateJeepMutation,
  useUpdateJeepAvailabilityMutation,
  useUpdateJeepActiveStatusMutation,
  useDeleteJeepMutation,
} from "@/store/api/jeepsApi";
import { toast } from "sonner";

const DEFAULT_FILTERS = {
  search: "",
  region: "",
  isActive: undefined,
  isAvailable: undefined,
  sortBy: "created_at",
  order: "desc",
  page: 1,
  limit: 20,
};

export function useAdminJeeps() {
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
  // Boolean filters: explicit if-statement (never &&-spread)
  if (filters.isActive !== undefined) queryParams.isActive = filters.isActive;
  if (filters.isAvailable !== undefined)
    queryParams.isAvailable = filters.isAvailable;

  const { data, isLoading, isFetching, isError } =
    useGetAdminJeepsQuery(queryParams);

  // Stable data ref — no empty flash during filter transitions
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

  const [createJeepNewDriver, { isLoading: isCreatingNew }] =
    useCreateJeepWithNewDriverMutation();
  const [createJeepExisting, { isLoading: isCreatingExisting }] =
    useCreateJeepWithExistingDriverMutation();
  const [updateJeep, { isLoading: isUpdating }] = useUpdateJeepMutation();
  const [updateAvailability, { isLoading: isUpdatingAvail }] =
    useUpdateJeepAvailabilityMutation();
  const [updateActiveStatus, { isLoading: isUpdatingActive }] =
    useUpdateJeepActiveStatusMutation();
  const [deleteJeep, { isLoading: isDeleting }] = useDeleteJeepMutation();

  const isCreating = isCreatingNew || isCreatingExisting;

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

  const handleCreateWithNewDriver = useCallback(
    async (formData) => {
      const result = await createJeepNewDriver(formData).unwrap();
      toast.success("Jeep created successfully");
      return result;
    },
    [createJeepNewDriver],
  );

  const handleCreateWithExistingDriver = useCallback(
    async (formData) => {
      const result = await createJeepExisting(formData).unwrap();
      toast.success("Jeep created successfully");
      return result;
    },
    [createJeepExisting],
  );

  const handleUpdate = useCallback(
    async (jeepId, formData) => {
      await updateJeep({ jeepId, formData }).unwrap();
      toast.success("Jeep updated successfully");
    },
    [updateJeep],
  );

  const handleAvailabilityToggle = useCallback(
    async (jeepId, isAvailable) => {
      await updateAvailability({ jeepId, isAvailable }).unwrap();
      toast.success(
        isAvailable ? "Marked as available" : "Marked as unavailable",
      );
    },
    [updateAvailability],
  );

  const handleActiveToggle = useCallback(
    async (jeepId, isActive) => {
      await updateActiveStatus({ jeepId, isActive }).unwrap();
      toast.success(isActive ? "Jeep activated" : "Jeep deactivated");
    },
    [updateActiveStatus],
  );

  const handleDelete = useCallback(
    async (jeepId) => {
      await deleteJeep(jeepId).unwrap();
      toast.success("Jeep deleted");
    },
    [deleteJeep],
  );

  const hasActiveFilters = Boolean(
    filters.search ||
    filters.region ||
    filters.isActive !== undefined ||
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
    isCreating,
    isUpdating,
    isDeleting,
    isUpdatingAvail,
    isUpdatingActive,
    handleSearch,
    handleFilter,
    handleSort,
    handlePage,
    handleClearFilters,
    handleCreateWithNewDriver,
    handleCreateWithExistingDriver,
    handleUpdate,
    handleAvailabilityToggle,
    handleActiveToggle,
    handleDelete,
  };
}
