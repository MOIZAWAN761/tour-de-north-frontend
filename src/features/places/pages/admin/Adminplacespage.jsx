//




// src/features/places/pages/AdminPlacesPage.jsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Plus, LayoutGrid, List, Loader2 } from "lucide-react";
import { Button }   from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { usePermissions } from "@/hooks/usePermissions";
import PlaceCard, { PlaceListItem } from "../../components/Placecard";
import PlaceFilters from "../../components/Placefilter";
import PlaceFormSheet   from "../../components/admin/PlaceFormSheet";
import { useAdminPlaces } from "../../hooks/useAdminPlaces";

export default function AdminPlacesPage() {
  const navigate      = useNavigate();
  const { canCreate } = usePermissions();
  const [showAddSheet, setShowAddSheet] = useState(false);
  const [viewMode, setViewMode]         = useState("grid");

  const {
    places, pagination, filters,
    isLoading, isFetching, isError,
    hasActiveFilters, isCreating,
    handleSearch, handleFilter, handleSort,
    handlePage, handleClearFilters, handleCreate,
  } = useAdminPlaces();

  const handleAddSubmit = async (formData) => {
    try {
      await handleCreate(formData);
      setShowAddSheet(false);
    } catch (err) {
      toast.error(err?.data?.message || "Failed to create place");
    }
  };

  // BUG FIX 3 — keep cards visible (dimmed) while fetching new filter results.
  // isLoading = true only on the very first load (no cached data at all).
  // isFetching = true on any subsequent fetch (filter change, page change, etc.)
  // When only isFetching (not isLoading), we already have `places` from the
  // useRef stableData in the hook, so we just dim the grid instead of showing
  // skeletons or empty state.
  const gridClass = cn(
    "grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 transition-opacity duration-200",
    isFetching && !isLoading ? "opacity-50 pointer-events-none" : "opacity-100"
  );
  const listClass = cn(
    "space-y-1.5 transition-opacity duration-200",
    isFetching && !isLoading ? "opacity-50 pointer-events-none" : "opacity-100"
  );

  return (
    <div className="space-y-4 pb-8">

      {/* ── Header ── */}
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-xl font-heading font-bold text-theme">Places</h1>
        <div className="flex items-center gap-2">
          <div className="hidden sm:flex items-center border border-[var(--border)] rounded-lg overflow-hidden h-8">
            <button
              onClick={() => setViewMode("grid")}
              className={cn("px-2 h-full transition-colors",
                viewMode === "grid" ? "bg-[var(--primary)] text-white" : "text-muted hover:text-theme")}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setViewMode("list")}
              className={cn("px-2 h-full transition-colors",
                viewMode === "list" ? "bg-[var(--primary)] text-white" : "text-muted hover:text-theme")}
            >
              <List className="w-3.5 h-3.5" />
            </button>
          </div>

          {canCreate && (
            <Button
              onClick={() => setShowAddSheet(true)}
              size="sm"
              className="gap-1.5 h-8 font-semibold"
              style={{ background: "var(--primary)" }}
            >
              <Plus className="w-3.5 h-3.5" />
              Add Place
            </Button>
          )}
        </div>
      </div>

      {/* ── Filters ── */}
      <PlaceFilters
        filters={filters}
        onSearch={handleSearch}
        onFilter={handleFilter}
        onSort={handleSort}
        onClearFilters={handleClearFilters}
        hasActiveFilters={hasActiveFilters}
        showAdminFilters
      />

      {/* ── Count + spinner ── */}
      <div className="flex items-center gap-2 h-4">
        {!isLoading && pagination.total > 0 && (
          <p className="text-xs text-muted">
            {pagination.total} place{pagination.total !== 1 ? "s" : ""}
            {hasActiveFilters ? " (filtered)" : ""}
          </p>
        )}
        {isFetching && <Loader2 className="w-3 h-3 text-muted animate-spin" />}
      </div>

      {/* ── Initial loading skeletons ── */}
      {isLoading && (
        <div className={cn(
          viewMode === "grid"
            ? "grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3"
            : "space-y-2"
        )}>
          {Array.from({ length: 10 }).map((_, i) =>
            viewMode === "grid"
              ? <div key={i} className="space-y-2">
                  <Skeleton className="h-40 w-full rounded-xl" />
                  <Skeleton className="h-3 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
              : <Skeleton key={i} className="h-[72px] w-full rounded-xl" />
          )}
        </div>
      )}

      {/* ── Error ── */}
      {isError && !isLoading && (
        <div className="text-center py-10">
          <p className="text-muted text-sm">Failed to load places.</p>
        </div>
      )}

      {/* ── Empty (only show when NOT fetching — prevents false empty during filter change) ── */}
      {!isLoading && !isError && !isFetching && places.length === 0 && (
        <div className="text-center py-14 border border-dashed border-[var(--border)] rounded-2xl">
          <p className="text-muted text-sm">
            {hasActiveFilters ? "No places match your filters." : "No places yet."}
          </p>
          {canCreate && !hasActiveFilters && (
            <Button onClick={() => setShowAddSheet(true)} size="sm"
              className="mt-3 gap-1.5" style={{ background: "var(--primary)" }}>
              <Plus className="w-3.5 h-3.5" />
              Add First Place
            </Button>
          )}
        </div>
      )}

      {/* ── Grid / list ── */}
      {!isLoading && !isError && places.length > 0 && (
        <>
          {viewMode === "grid" ? (
            <div className={gridClass}>
              {places.map((place) => (
                <PlaceCard key={place.id} place={place}
                  onClick={(id) => navigate(`/admin/places/${id}`)} />
              ))}
            </div>
          ) : (
            <div className={listClass}>
              {places.map((place) => (
                <PlaceListItem key={place.id} place={place}
                  onClick={(id) => navigate(`/admin/places/${id}`)} />
              ))}
            </div>
          )}

          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-2">
              <Button variant="outline" size="sm" className="h-8 border-[var(--border)] text-theme"
                disabled={filters.page <= 1} onClick={() => handlePage(filters.page - 1)}>
                ← Prev
              </Button>
              <span className="text-xs text-muted">{filters.page} / {pagination.totalPages}</span>
              <Button variant="outline" size="sm" className="h-8 border-[var(--border)] text-theme"
                disabled={filters.page >= pagination.totalPages} onClick={() => handlePage(filters.page + 1)}>
                Next →
              </Button>
            </div>
          )}
        </>
      )}

      {/* ── Add Place Sheet ── */}
      {canCreate && (
        <PlaceFormSheet
          open={showAddSheet}
          onOpenChange={setShowAddSheet}
          onSubmit={handleAddSubmit}
          isLoading={isCreating}
        />
      )}
    </div>
  );
}