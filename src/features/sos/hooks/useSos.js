// src/features/sos/hooks/useSos.js

import { useState, useRef } from "react";
import { toast } from "sonner";
import {
  useGetMySosListQuery,
  useGetSosByIdQuery,
  useCreateSosForSelfMutation,
  useCreateSosForOtherMutation,
  useUpdateSosContextMutation,
} from "@/store/api/sosApi";

const DEFAULT_FILTERS = {
  status: "active", // 'active', 'resolved', 'all'
  page: 1,
  limit: 20,
};

export function useSos() {
  const [filters, setFilters] = useState(DEFAULT_FILTERS);

  // Stable data ref — prevents empty flash when filters change
  const lastDataRef = useRef([]);
  const lastPagRef = useRef({ total: 0, page: 1, limit: 20, totalPages: 1 });

  const queryParams = {
    status: filters.status === "all" ? undefined : filters.status,
    page: filters.page,
    limit: filters.limit,
  };

  const { data, isLoading, isFetching, isError, error } =
    useGetMySosListQuery(queryParams);

  // Handle both response structures
  if (data?.data) {
    if (Array.isArray(data.data)) {
      lastDataRef.current = data.data;
    } else if (data.data.sos) {
      lastDataRef.current = data.data.sos;
    }
  }

  if (data?.pagination) {
    lastPagRef.current = data.pagination;
  }

  const sosList = lastDataRef.current;
  const pagination = lastPagRef.current;

  // Mutations
  const [createSosForSelf, { isLoading: isCreatingSelf }] =
    useCreateSosForSelfMutation();
  const [createSosForOther, { isLoading: isCreatingOther }] =
    useCreateSosForOtherMutation();
  const [updateContext, { isLoading: isUpdatingContext }] =
    useUpdateSosContextMutation();

  // Filter handlers
  const handleStatusFilter = (status) =>
    setFilters((f) => ({ ...f, status, page: 1 }));

  const handlePage = (page) => setFilters((f) => ({ ...f, page }));

  const handleClearFilters = () => setFilters(DEFAULT_FILTERS);

  // Mutation handlers
  const handleCreateSosForSelf = async (locationData) => {
    try {
      const result = await createSosForSelf(locationData).unwrap();
      toast.success("SOS sent successfully!");
      return result;
    } catch (error) {
      toast.error(error?.data?.message || "Failed to send SOS");
      throw error;
    }
  };

  const handleCreateSosForOther = async (sosData) => {
    try {
      const result = await createSosForOther(sosData).unwrap();
      toast.success("SOS sent successfully!");
      return result;
    } catch (error) {
      toast.error(error?.data?.message || "Failed to send SOS");
      throw error;
    }
  };

  const handleUpdateContext = async (sosId, contextData) => {
    try {
      await updateContext({ sosId, ...contextData }).unwrap();
      toast.success("Emergency details updated");
    } catch (error) {
      toast.error(error?.data?.message || "Failed to update details");
      throw error;
    }
  };

  return {
    sosList,
    pagination,
    filters,
    isLoading,
    isFetching,
    isError,
    error,
    isCreatingSelf,
    isCreatingOther,
    isUpdatingContext,
    handleStatusFilter,
    handlePage,
    handleClearFilters,
    handleCreateSosForSelf,
    handleCreateSosForOther,
    handleUpdateContext,
  };
}

// Hook for single SOS detail
export function useSosDetail(sosId) {
  const { data, isLoading, isError, error } = useGetSosByIdQuery(sosId, {
    skip: !sosId,
  });

  const [updateContext, { isLoading: isUpdatingContext }] =
    useUpdateSosContextMutation();

  const sos = data?.data;

  const handleUpdateContext = async (contextData) => {
    try {
      await updateContext({ sosId: parseInt(sosId), ...contextData }).unwrap();
      toast.success("Emergency details updated");
    } catch (error) {
      toast.error(error?.data?.message || "Failed to update details");
      throw error;
    }
  };

  return {
    sos,
    isLoading,
    isError,
    error,
    isUpdatingContext,
    handleUpdateContext,
  };
}
