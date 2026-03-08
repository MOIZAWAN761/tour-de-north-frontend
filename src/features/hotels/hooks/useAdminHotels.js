// src/features/hotels/hooks/useAdminHotels.js
import { useState, useCallback, useDeferredValue, useRef } from "react";
import {
  useGetAdminHotelsQuery,
  useCreateHotelMutation,
  useUpdateHotelMutation,
  useDeleteHotelMutation,
  useUpdateHotelActiveStatusMutation,
  useAddHotelImageMutation,
  useDeleteHotelImageMutation,
} from "@/store/api/hotelsApi";
import { toast } from "sonner";

const DEFAULT_FILTERS = {
  search: "",
  region: "",
  isAllSeason: undefined,
  isActive: undefined, // undefined=all, true=active only, false=inactive only
  sortBy: "created_at",
  order: "desc",
  page: 1,
  limit: 20,
};

export function useAdminHotels() {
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
  // isActive boolean: use if-statement, never &&-spread (false && ... = false → drops value)
  if (filters.isAllSeason !== undefined)
    queryParams.isAllSeason = filters.isAllSeason;
  if (filters.isActive !== undefined) queryParams.isActive = filters.isActive;

  const { data, isLoading, isFetching, isError } =
    useGetAdminHotelsQuery(queryParams);

  // Stable data — no empty flash during filter transitions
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

  const [createHotel, { isLoading: isCreating }] = useCreateHotelMutation();
  const [updateHotel, { isLoading: isUpdating }] = useUpdateHotelMutation();
  const [deleteHotel, { isLoading: isDeleting }] = useDeleteHotelMutation();
  const [updateActiveStatus, { isLoading: isUpdatingActive }] =
    useUpdateHotelActiveStatusMutation();
  const [addHotelImage, { isLoading: isAddingImage }] =
    useAddHotelImageMutation();
  const [deleteHotelImage, { isLoading: isDeletingImage }] =
    useDeleteHotelImageMutation();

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

  const handleCreate = useCallback(
    async (formData) => {
      const result = await createHotel(formData).unwrap();
      toast.success("Hotel created successfully");
      return result;
    },
    [createHotel],
  );

  const handleUpdate = useCallback(
    async (hotelId, formData) => {
      await updateHotel({ hotelId, formData }).unwrap();
      toast.success("Hotel updated successfully");
    },
    [updateHotel],
  );

  const handleDelete = useCallback(
    async (hotelId) => {
      await deleteHotel(hotelId).unwrap();
      toast.success("Hotel deleted");
    },
    [deleteHotel],
  );

  const handleActiveToggle = useCallback(
    async (hotelId, isActive) => {
      await updateActiveStatus({ hotelId, isActive }).unwrap();
      toast.success(isActive ? "Hotel activated" : "Hotel deactivated");
    },
    [updateActiveStatus],
  );

  const handleAddImage = useCallback(
    async (hotelId, formData) => {
      await addHotelImage({ hotelId, formData }).unwrap();
      toast.success("Image added");
    },
    [addHotelImage],
  );

  const handleDeleteImage = useCallback(
    async (hotelId, imageId) => {
      await deleteHotelImage({ hotelId, imageId }).unwrap();
      toast.success("Image deleted");
    },
    [deleteHotelImage],
  );

  const hasActiveFilters = Boolean(
    filters.search ||
    filters.region ||
    filters.isAllSeason !== undefined ||
    filters.isActive !== undefined ||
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
    isCreating,
    isUpdating,
    isDeleting,
    isUpdatingActive,
    isAddingImage,
    isDeletingImage,
    handleSearch,
    handleFilter,
    handleSort,
    handlePage,
    handleClearFilters,
    handleCreate,
    handleUpdate,
    handleDelete,
    handleActiveToggle,
    handleAddImage,
    handleDeleteImage,
  };
}
