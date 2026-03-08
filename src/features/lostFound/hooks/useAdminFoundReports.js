// src/features/lostFound/hooks/useAdminFoundReports.js
import { useState, useRef, useDeferredValue } from "react";
import { toast } from "sonner";
import {
  useAdminGetFoundReportsQuery,
  useAdminUpdateFoundStatusMutation,
  useAdminDeleteFoundReportMutation,
  useCreateResolvedCaseMutation,
} from "@/store/api/lostFoundApi";

const DEFAULT_FILTERS = {
  search: "",
  itemCategory: "",
  foundLocation: "",
  dateFrom: "",
  dateTo: "",
  status: "",
  sortBy: "created_at",
  order: "desc",
  page: 1,
  limit: 20,
};

export function useAdminFoundReports() {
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
    ...(filters.status && { status: filters.status }),
    sortBy: filters.sortBy,
    order: filters.order,
    page: filters.page,
    limit: filters.limit,
  };

  const { data, isLoading, isFetching, isError } =
    useAdminGetFoundReportsQuery(queryParams);

  if (data?.data) lastDataRef.current = data.data;
  if (data?.pagination) lastPagRef.current = data.pagination;

  const reports = lastDataRef.current;
  const pagination = lastPagRef.current;

  const [adminUpdateStatus, { isLoading: isUpdating }] =
    useAdminUpdateFoundStatusMutation();
  const [adminDeleteReport, { isLoading: isDeleting }] =
    useAdminDeleteFoundReportMutation();
  const [createResolved, { isLoading: isResolving }] =
    useCreateResolvedCaseMutation();

  const handleSearch = (val) =>
    setFilters((f) => ({ ...f, search: val, page: 1 }));
  const handleFilter = (key, val) =>
    setFilters((f) => ({ ...f, [key]: val, page: 1 }));
  const handleSort = (sortBy, order) =>
    setFilters((f) => ({ ...f, sortBy, order, page: 1 }));
  const handlePage = (page) => setFilters((f) => ({ ...f, page }));
  const handleClearFilters = () => setFilters(DEFAULT_FILTERS);

  const hasActiveFilters =
    !!filters.search ||
    !!filters.itemCategory ||
    !!filters.foundLocation ||
    !!filters.dateFrom ||
    !!filters.dateTo ||
    !!filters.status;

  const handleUpdateStatus = async (reportId, status) => {
    await adminUpdateStatus({ reportId, status }).unwrap();
    toast.success(`Status updated to ${status}`);
  };

  const handleDelete = async (reportId) => {
    await adminDeleteReport(reportId).unwrap();
    toast.success("Report deleted");
  };

  const handleResolveCase = async (body) => {
    const result = await createResolved(body).unwrap();
    toast.success("Case resolved successfully");
    return result;
  };

  return {
    reports,
    pagination,
    filters,
    isLoading,
    isFetching,
    isError,
    isUpdating,
    isDeleting,
    isResolving,
    hasActiveFilters,
    handleSearch,
    handleFilter,
    handleSort,
    handlePage,
    handleClearFilters,
    handleUpdateStatus,
    handleDelete,
    handleResolveCase,
  };
}
