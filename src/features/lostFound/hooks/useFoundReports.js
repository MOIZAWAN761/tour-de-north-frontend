// src/features/lostFound/hooks/useFoundReports.js
import { useState, useRef, useDeferredValue } from "react";
import { toast } from "sonner";
import {
  useGetFoundReportsQuery,
  useCreateFoundReportMutation,
  useUpdateFoundReportStatusMutation,
  useDeleteFoundReportMutation,
  useClaimFoundItemMutation,
} from "@/store/api/lostFoundApi";

const DEFAULT_FILTERS = {
  search: "",
  itemCategory: "",
  foundLocation: "",
  dateFrom: "",
  dateTo: "",
  status: "active",
  sortBy: "created_at",
  order: "desc",
  page: 1,
  limit: 20,
  myItemsOnly: false,
};

export function useFoundReports() {
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const deferredSearch = useDeferredValue(filters.search);

  const lastDataRef = useRef([]);
  const lastPagRef = useRef({ total: 0, page: 1, limit: 20, totalPages: 1 });

  const queryParams = {
    ...(deferredSearch && { search: deferredSearch }),
    ...(filters.itemCategory && { itemCategory: filters.itemCategory }),
    ...(filters.foundLocation && { foundLocation: filters.foundLocation }),
    ...(filters.dateFrom && { dateFrom: filters.dateFrom }),
    ...(filters.dateTo && { dateTo: filters.dateTo }),
    status: filters.status,
    sortBy: filters.sortBy,
    order: filters.order,
    page: filters.page,
    limit: filters.limit,
    myItemsOnly: filters.myItemsOnly,
  };

  const { data, isLoading, isFetching, isError } =
    useGetFoundReportsQuery(queryParams);

  if (data?.data) lastDataRef.current = data.data;
  if (data?.pagination) lastPagRef.current = data.pagination;

  const reports = lastDataRef.current;
  const pagination = lastPagRef.current;

  const [createFoundReport, { isLoading: isCreating }] =
    useCreateFoundReportMutation();
  const [updateStatus, { isLoading: isUpdating }] =
    useUpdateFoundReportStatusMutation();
  const [deleteFoundReport, { isLoading: isDeleting }] =
    useDeleteFoundReportMutation();
  const [claimFoundItem, { isLoading: isClaiming }] =
    useClaimFoundItemMutation();

  const handleSearch = (val) =>
    setFilters((f) => ({ ...f, search: val, page: 1 }));
  const handleFilter = (key, val) =>
    setFilters((f) => ({ ...f, [key]: val, page: 1 }));
  const handleSort = (sortBy, order) =>
    setFilters((f) => ({ ...f, sortBy, order, page: 1 }));
  const handlePage = (page) => setFilters((f) => ({ ...f, page }));
  const handleClearFilters = () => setFilters(DEFAULT_FILTERS);
  const toggleMyItems = () =>
    setFilters((f) => ({ ...f, myItemsOnly: !f.myItemsOnly, page: 1 }));

  const hasActiveFilters =
    !!filters.search ||
    !!filters.itemCategory ||
    !!filters.foundLocation ||
    !!filters.dateFrom ||
    !!filters.dateTo ||
    filters.myItemsOnly;

  const handleCreate = async (formData) => {
    const result = await createFoundReport(formData).unwrap();
    toast.success("Found report submitted successfully");
    return result;
  };

  const handleUpdateStatus = async (reportId, status) => {
    await updateStatus({ reportId, status }).unwrap();
    toast.success(`Status updated to ${status}`);
  };

  const handleDelete = async (reportId) => {
    await deleteFoundReport(reportId).unwrap();
    toast.success("Report deleted");
  };

  const handleClaim = async (reportId, notes) => {
    const result = await claimFoundItem({ reportId, notes }).unwrap();
    toast.success("Claim submitted successfully");
    return result;
  };

  return {
    reports,
    pagination,
    filters,
    isLoading,
    isFetching,
    isError,
    isCreating,
    isUpdating,
    isDeleting,
    isClaiming,
    hasActiveFilters,
    handleSearch,
    handleFilter,
    handleSort,
    handlePage,
    handleClearFilters,
    toggleMyItems,
    handleCreate,
    handleUpdateStatus,
    handleDelete,
    handleClaim,
  };
}
