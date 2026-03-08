// src/features/jeeps/pages/AdminJeepsPage.jsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Plus, LayoutGrid, List, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { usePermissions } from "@/hooks/usePermissions";
import JeepCard, { JeepListItem } from "../components/JeepCard";
import JeepFilters from "../components/JeepFilters";
import JeepFormSheet from "../components/admin/JeepFormSheet";
import { useAdminJeeps } from "../hooks/useAdminJeeps";

function SkeletonGrid({ count = 10 }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="bg-card border border-[var(--border)] rounded-xl overflow-hidden"
        >
          <Skeleton className="h-40 w-full" />
          <div className="p-2.5 space-y-1.5">
            <Skeleton className="h-3.5 w-3/4" />
            <Skeleton className="h-3 w-1/2" />
          </div>
        </div>
      ))}
    </div>
  );
}

function Pagination({ pagination, onPage }) {
  if (!pagination || pagination.totalPages <= 1) return null;
  return (
    <div className="flex items-center justify-center gap-2 mt-6">
      <Button
        variant="outline"
        size="sm"
        disabled={pagination.page <= 1}
        onClick={() => onPage(pagination.page - 1)}
        className="h-8 px-3 text-xs border-[var(--border)] text-theme"
      >
        ← Prev
      </Button>
      <span className="text-xs text-muted">
        {pagination.page} / {pagination.totalPages}
      </span>
      <Button
        variant="outline"
        size="sm"
        disabled={pagination.page >= pagination.totalPages}
        onClick={() => onPage(pagination.page + 1)}
        className="h-8 px-3 text-xs border-[var(--border)] text-theme"
      >
        Next →
      </Button>
    </div>
  );
}

export default function AdminJeepsPage() {
  const navigate = useNavigate();
  const { canCreate } = usePermissions();
  const [showAddSheet, setShowAddSheet] = useState(false);
  const [viewMode, setViewMode] = useState("grid");

  const {
    jeeps,
    pagination,
    filters,
    isLoading,
    isFetching,
    isError,
    hasActiveFilters,
    isCreating,
    handleSearch,
    handleFilter,
    handleSort,
    handlePage,
    handleClearFilters,
    handleCreateWithNewDriver,
    handleCreateWithExistingDriver,
  } = useAdminJeeps();

  const handleAddSubmit = async (formData, mode) => {
    try {
      if (mode === "new") {
        await handleCreateWithNewDriver(formData);
      } else {
        await handleCreateWithExistingDriver(formData);
      }
      setShowAddSheet(false);
    } catch (err) {
      // Surface backend error messages (CNIC conflict, duplicate jeep number, etc.)
      toast.error(
        err?.data?.message ||
          err?.data?.errors?.[0]?.message ||
          "Failed to create jeep",
      );
    }
  };

  const gridClass = cn(
    "grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 transition-opacity duration-200",
    isFetching && !isLoading ? "opacity-50 pointer-events-none" : "opacity-100",
  );
  const listClass = cn(
    "space-y-1.5 transition-opacity duration-200",
    isFetching && !isLoading ? "opacity-50 pointer-events-none" : "opacity-100",
  );

  return (
    <div className="space-y-4 pb-8">
      {/* ── Header ── */}
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-xl font-heading font-bold text-theme">Jeeps</h1>
        <div className="flex items-center gap-2">
          <div className="hidden sm:flex items-center border border-[var(--border)] rounded-lg overflow-hidden h-8">
            <button
              onClick={() => setViewMode("grid")}
              className={cn(
                "px-2 h-full transition-colors",
                viewMode === "grid"
                  ? "bg-[var(--primary)] text-white"
                  : "text-muted hover:text-theme",
              )}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setViewMode("list")}
              className={cn(
                "px-2 h-full transition-colors",
                viewMode === "list"
                  ? "bg-[var(--primary)] text-white"
                  : "text-muted hover:text-theme",
              )}
            >
              <List className="w-3.5 h-3.5" />
            </button>
          </div>

          {canCreate && (
            <Button
              size="sm"
              onClick={() => setShowAddSheet(true)}
              className="h-8 gap-1.5 bg-[var(--primary)] hover:bg-[var(--primary)]/90 text-white text-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Jeep
            </Button>
          )}
        </div>
      </div>

      {/* ── Filters ── */}
      <JeepFilters
        filters={filters}
        onSearch={handleSearch}
        onFilter={handleFilter}
        onSort={handleSort}
        onClearFilters={handleClearFilters}
        hasActiveFilters={hasActiveFilters}
        showAdminFilters
        placeholder="Search jeeps, drivers…"
      />

      {/* ── Count ── */}
      <div className="flex items-center gap-2">
        <p className="text-xs text-muted">
          {pagination.total} jeep{pagination.total !== 1 ? "s" : ""}
        </p>
        {isFetching && !isLoading && (
          <Loader2 className="w-3 h-3 text-muted animate-spin" />
        )}
      </div>

      {/* ── Content ── */}
      {isLoading ? (
        <SkeletonGrid />
      ) : isError ? (
        <p className="text-center text-muted py-16 text-sm">
          Failed to load jeeps.
        </p>
      ) : jeeps.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-muted text-sm">No jeeps found.</p>
          {hasActiveFilters && (
            <button
              onClick={handleClearFilters}
              className="mt-2 text-xs text-[var(--primary)] hover:underline"
            >
              Clear filters
            </button>
          )}
        </div>
      ) : viewMode === "grid" ? (
        <div className={gridClass}>
          {jeeps.map((jeep) => (
            <JeepCard
              key={jeep.id}
              jeep={jeep}
              onClick={(id) => navigate(`/admin/jeeps/${id}`)}
            />
          ))}
        </div>
      ) : (
        <div className={listClass}>
          {jeeps.map((jeep) => (
            <JeepListItem
              key={jeep.id}
              jeep={jeep}
              onClick={(id) => navigate(`/admin/jeeps/${id}`)}
            />
          ))}
        </div>
      )}

      <Pagination pagination={pagination} onPage={handlePage} />

      {/* ── Add Jeep Sheet ── */}
      <JeepFormSheet
        open={showAddSheet}
        onOpenChange={setShowAddSheet}
        onSubmit={handleAddSubmit}
        isLoading={isCreating}
      />
    </div>
  );
}
