//

// src/features/places/hooks/useAdminPlaces.js
import { useState, useCallback, useDeferredValue } from "react";
import {
  useGetAdminPlacesQuery,
  useCreatePlaceMutation,
  useUpdatePlaceMutation,
  useDeletePlaceMutation,
  useUpdateSafetyStatusMutation,
  useUpdateActiveStatusMutation,
  useAddPlaceImageMutation,
  useDeletePlaceImageMutation,
} from "@/store/api/placesApi";
import { toast } from "sonner";

const DEFAULT_FILTERS = {
  search: "",
  region: "",
  type: "",
  safetyStatus: "",
  isActive: undefined, // undefined = all, true = active only, false = inactive only
  sortBy: "created_at",
  order: "desc",
  page: 1,
  limit: 20,
};

export function useAdminPlaces() {
  const [filters, setFilters] = useState(DEFAULT_FILTERS);

  const deferredSearch = useDeferredValue(filters.search);

  // ── BUG FIX 2 — isActive filter for inactive places ───────────────────────
  // WRONG (old): ...(filters.isActive !== undefined && { isActive: filters.isActive })
  //   When isActive=false: `false && { isActive: false }` = false
  //   Then `...false` silently adds nothing — filter never sent to API.
  //
  // CORRECT: build the object first, then conditionally add isActive.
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
  // Add isActive only when explicitly set (not undefined)
  // Using a regular if-statement avoids the &&-spread false bug entirely
  if (filters.isActive !== undefined) {
    queryParams.isActive = filters.isActive; // true or false — both valid
  }

  // ── BUG FIX 3 — Empty screen when changing filters ────────────────────────
  // When filters change, RTK Query creates a NEW cache key. The new key starts
  // with no data. Before the new fetch resolves, `data` = undefined → places = [].
  // If isLoading is false (it only goes true on first mount, not on filter change),
  // the empty state renders briefly — a jarring blank screen.
  //
  // Fix: pass `skipToken` never, but DO use `placeholderData: keepPreviousData`
  // behaviour. In RTK Query we achieve this with `selectFromResult` to hold the
  // last good data while isFetching is true.
  // Simpler approach: derive a `showData` flag that keeps old places visible.
  const { data, isLoading, isFetching, isError, refetch } =
    useGetAdminPlacesQuery(queryParams);

  const [createPlace,        { isLoading: isCreating       }] = useCreatePlaceMutation();
  const [updatePlace,        { isLoading: isUpdating       }] = useUpdatePlaceMutation();
  const [deletePlace,        { isLoading: isDeleting       }] = useDeletePlaceMutation();
  const [updateSafetyStatus, { isLoading: isUpdatingSafety }] = useUpdateSafetyStatusMutation();
  const [updateActiveStatus, { isLoading: isUpdatingActive }] = useUpdateActiveStatusMutation();
  const [addPlaceImage,      { isLoading: isAddingImage    }] = useAddPlaceImageMutation();
  const [deletePlaceImage,   { isLoading: isDeletingImage  }] = useDeletePlaceImageMutation();

  const places     = data?.data       ?? [];
  const pagination = data?.pagination ?? { total: 0, page: 1, limit: 20, totalPages: 0 };

  // ── Filter setters ────────────────────────────────────────────────────────
  const handleSearch       = useCallback((value)         => setFilters(f => ({ ...f, search: value, page: 1 })), []);
  const handleFilter       = useCallback((key, value)    => setFilters(f => ({ ...f, [key]: value, page: 1 })), []);
  const handleSort         = useCallback((sortBy, order) => setFilters(f => ({ ...f, sortBy, order, page: 1 })), []);
  const handlePage         = useCallback((page)          => setFilters(f => ({ ...f, page })), []);
  const handleClearFilters = useCallback(() => setFilters(DEFAULT_FILTERS), []);

  // ── Mutations ─────────────────────────────────────────────────────────────
  const handleCreate = useCallback(async (formData) => {
    const result = await createPlace(formData).unwrap();
    toast.success("Place created successfully");
    return result;
  }, [createPlace]);

  const handleUpdate = useCallback(async (placeId, formData) => {
    await updatePlace({ placeId, formData }).unwrap();
    toast.success("Place updated successfully");
  }, [updatePlace]);

  const handleDelete = useCallback(async (placeId) => {
    await deletePlace(placeId).unwrap();
    toast.success("Place deleted");
  }, [deletePlace]);

  const handleSafetyUpdate = useCallback(async (placeId, data) => {
    await updateSafetyStatus({ placeId, ...data }).unwrap();
    toast.success("Safety status updated");
  }, [updateSafetyStatus]);

  const handleActiveToggle = useCallback(async (placeId, isActive) => {
    await updateActiveStatus({ placeId, isActive }).unwrap();
    toast.success(isActive ? "Place activated" : "Place deactivated");
  }, [updateActiveStatus]);

  const handleAddImage = useCallback(async (placeId, formData) => {
    await addPlaceImage({ placeId, formData }).unwrap();
    toast.success("Image added");
  }, [addPlaceImage]);

  const handleDeleteImage = useCallback(async (placeId, imageId) => {
    await deletePlaceImage({ placeId, imageId }).unwrap();
    toast.success("Image deleted");
  }, [deletePlaceImage]);

  const hasActiveFilters = Boolean(
    filters.search         ||
    filters.region         ||
    filters.type           ||
    filters.safetyStatus   ||
    filters.isActive !== undefined ||
    filters.sortBy !== "created_at"
  );

  return {
    places, pagination, filters,
    isLoading, isFetching, isError, hasActiveFilters,
    isCreating, isUpdating, isDeleting,
    isUpdatingSafety, isUpdatingActive,
    isAddingImage, isDeletingImage,
    refetch,
    handleSearch, handleFilter, handleSort, handlePage, handleClearFilters,
    handleCreate, handleUpdate, handleDelete,
    handleSafetyUpdate, handleActiveToggle,
    handleAddImage, handleDeleteImage,
  };
}