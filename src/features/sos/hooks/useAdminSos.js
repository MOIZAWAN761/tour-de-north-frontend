// src/features/sos/hooks/useAdminSos.js

import { useState, useRef, useCallback } from "react";
import { toast } from "sonner";
import {
  useGetAdminSosListQuery,
  useGetSosByIdQuery,
  useAcknowledgeSosMutation,
  useUpdateSosStatusMutation,
  useResolveSosMutation,
} from "@/store/api/sosApi";

const DEFAULT_FILTERS = {
  status: "active",
  priority: "",
  acknowledgedBy: "", // empty = any admin
  page: 1,
  limit: 50,
};

export function useAdminSos(initialFilters = DEFAULT_FILTERS) {
  const [filters, setFilters] = useState(initialFilters);

  // Stable data ref
  const lastDataRef = useRef([]);
  const lastPagRef = useRef({ total: 0, page: 1, limit: 50, totalPages: 1 });

  const queryParams = {
    status: filters.status === "all" ? undefined : filters.status,
    ...(filters.priority && { priority: filters.priority }),
    ...(filters.acknowledgedBy && { acknowledgedBy: filters.acknowledgedBy }),
    page: filters.page,
    limit: filters.limit,
  };

  const { data, isLoading, isFetching, isError, error } =
    useGetAdminSosListQuery(queryParams);

  if (data?.data) {
    lastDataRef.current = Array.isArray(data.data)
      ? data.data
      : data.data.sos || [];
  }
  if (data?.pagination) {
    lastPagRef.current = data.pagination;
  }

  const sosList = lastDataRef.current;
  const pagination = lastPagRef.current;

  // Mutations
  const [acknowledge, { isLoading: isAcknowledging }] =
    useAcknowledgeSosMutation();
  const [updateStatus, { isLoading: isUpdatingStatus }] =
    useUpdateSosStatusMutation();
  const [resolve, { isLoading: isResolving }] = useResolveSosMutation();

  // Filter handlers
  const setFilter = useCallback((key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value, page: 1 }));
  }, []);

  const handlePage = useCallback((page) => {
    setFilters((prev) => ({ ...prev, page }));
  }, []);

  const resetFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
  }, []);

  const hasActiveFilters = filters.priority !== "";

  // Mutation handlers
  const handleAcknowledge = useCallback(
    async (sosId) => {
      try {
        await acknowledge(parseInt(sosId)).unwrap();
        toast.success("SOS acknowledged");
      } catch (err) {
        toast.error(err?.data?.message || "Failed to acknowledge");
        throw err;
      }
    },
    [acknowledge],
  );

  const handleUpdateStatus = useCallback(
    async (sosId, status) => {
      try {
        await updateStatus({ sosId: parseInt(sosId), status }).unwrap();
        toast.success(`Status updated to ${status}`);
      } catch (err) {
        toast.error(err?.data?.message || "Failed to update status");
        throw err;
      }
    },
    [updateStatus],
  );

  const handleResolve = useCallback(
    async (sosId, resolutionType, notes) => {
      try {
        await resolve({
          sosId: parseInt(sosId),
          resolutionType,
          notes,
        }).unwrap();
        toast.success("SOS resolved");
      } catch (err) {
        toast.error(err?.data?.message || "Failed to resolve SOS");
        throw err;
      }
    },
    [resolve],
  );

  return {
    sosList,
    pagination,
    filters,
    isLoading,
    isFetching,
    isError,
    error,
    isAcknowledging,
    isUpdatingStatus,
    isResolving,
    hasActiveFilters,
    setFilter,
    handlePage,
    resetFilters,
    handleAcknowledge,
    handleUpdateStatus,
    handleResolve,
  };
}

// Hook for admin SOS detail view (unchanged)
export function useAdminSosDetail(sosId) {
  const { data, isLoading, isError, error } = useGetSosByIdQuery(sosId, {
    skip: !sosId,
  });

  const [acknowledge, { isLoading: isAcknowledging }] =
    useAcknowledgeSosMutation();
  const [updateStatus, { isLoading: isUpdatingStatus }] =
    useUpdateSosStatusMutation();
  const [resolve, { isLoading: isResolving }] = useResolveSosMutation();

  const sos = data?.data;

  const handleAcknowledge = async () => {
    try {
      await acknowledge(parseInt(sosId)).unwrap();
      toast.success("SOS acknowledged");
    } catch (err) {
      toast.error(err?.data?.message || "Failed to acknowledge");
      throw err;
    }
  };

  const handleUpdateStatus = async (status) => {
    try {
      await updateStatus({ sosId: parseInt(sosId), status }).unwrap();
      toast.success(`Status updated to ${status}`);
    } catch (err) {
      toast.error(err?.data?.message || "Failed to update");
      throw err;
    }
  };

  const handleResolve = async (resolutionType, notes) => {
    try {
      await resolve({ sosId: parseInt(sosId), resolutionType, notes }).unwrap();
      toast.success("SOS resolved");
    } catch (err) {
      toast.error(err?.data?.message || "Failed to resolve");
      throw err;
    }
  };

  return {
    sos,
    isLoading,
    isError,
    error,
    isAcknowledging,
    isUpdatingStatus,
    isResolving,
    handleAcknowledge,
    handleUpdateStatus,
    handleResolve,
  };
}
