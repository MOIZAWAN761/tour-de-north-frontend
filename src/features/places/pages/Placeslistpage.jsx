



// src/features/places/pages/PlacesListPage.jsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Loader2, LayoutGrid, List } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import {
  useGetTrendingPlacesQuery,
  useGetSavedPlacesQuery,
} from "@/store/api/placesApi";

import PlaceCard from "../components/PlaceCard";
import { PlaceListItem } from "../components/Placecard";
import PlaceFilters from "../components/Placefilter";
import { usePlaces } from "../hooks/usePlaces";

export default function PlacesListPage() {
  const navigate = useNavigate();
  const [tab, setTab]           = useState("all");
  const [viewMode, setViewMode] = useState("grid");

  const {
    places,
    pagination,
    filters,
    isLoading,
    isFetching,
    isError,
    hasActiveFilters,
    handleSearch,
    handleFilter,
    handleSort,
    handlePage,
    handleClearFilters,
    handleSave,
    handleUnsave,
  } = usePlaces();

  const { data: trendingData, isLoading: trendingLoading } =
    useGetTrendingPlacesQuery(20, { skip: tab !== "trending" });

  const { data: savedData, isLoading: savedLoading } = useGetSavedPlacesQuery(
    { page: 1, limit: 50 },
    { skip: tab !== "saved" }
  );

  const trendingPlaces = trendingData?.data ?? [];
  const savedPlaces    = savedData?.data    ?? [];

  const handlePlaceClick = (placeId) => navigate(`/home/places/${placeId}`);

  // ── WHY NO StaggerContainer key ───────────────────────────────────────────
  // key={JSON.stringify(filters)} causes full unmount → Framer Motion starts
  // each child at opacity:0. If RTK Query re-renders before animation finishes,
  // cards stay invisible (ghost card bug). Simple CSS opacity transition instead.
  // ─────────────────────────────────────────────────────────────────────────

  const gridClass = cn(
    "grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 transition-opacity duration-150",
    isFetching && !isLoading ? "opacity-50 pointer-events-none" : "opacity-100"
  );
  const listClass = cn(
    "space-y-2 transition-opacity duration-150",
    isFetching && !isLoading ? "opacity-50 pointer-events-none" : "opacity-100"
  );

  const renderSkeletons = () =>
    viewMode === "grid" ? (
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="space-y-2">
            <Skeleton className="h-40 w-full rounded-xl" />
            <Skeleton className="h-3 w-3/4" />
            <Skeleton className="h-3 w-1/2" />
          </div>
        ))}
      </div>
    ) : (
      <div className="space-y-2">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-[72px] w-full rounded-xl" />
        ))}
      </div>
    );

  const renderItems = (items, loading, emptyMsg) => {
    if (loading) return renderSkeletons();

    if (!items.length) {
      return (
        <div className="text-center py-12 border border-dashed border-[var(--border)] rounded-2xl">
          <p className="text-sm text-muted">{emptyMsg}</p>
        </div>
      );
    }

    return viewMode === "grid" ? (
      <div className={gridClass}>
        {items.map((place) => (
          <PlaceCard
            key={place.id}
            place={place}
            onClick={handlePlaceClick}
            onSave={handleSave}
            onUnsave={handleUnsave}
            showSave
          />
        ))}
      </div>
    ) : (
      <div className={listClass}>
        {items.map((place) => (
          <PlaceListItem
            key={place.id}
            place={place}
            onClick={handlePlaceClick}
            onSave={handleSave}
            onUnsave={handleUnsave}
            showSave
          />
        ))}
      </div>
    );
  };

  return (
    // ScrollArea fills available height from the parent layout.
    // h-full is required — the parent (AdminLayout or MainLayout content area)
    // must also be h-full / flex-1. The scrollbar appears on the right edge.
    <ScrollArea className="h-full w-full">
      {/* All actual content goes inside a padded inner div */}
      <div className="space-y-3 p-1 pb-8">

        {/* ── Header: title + view toggle ── */}
        <div className="flex items-center justify-between">
          <h1 className="text-lg font-heading font-bold text-theme">Places</h1>
          <div className="flex items-center border border-[var(--border)] rounded-lg overflow-hidden h-8">
            <button
              onClick={() => setViewMode("grid")}
              className={cn(
                "px-2 h-full transition-colors",
                viewMode === "grid"
                  ? "bg-[var(--primary)] text-white"
                  : "text-muted hover:text-theme"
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
                  : "text-muted hover:text-theme"
              )}
            >
              <List className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* ── Tabs ── */}
        <Tabs value={tab} onValueChange={setTab}>
          <TabsList className="bg-card border border-[var(--border)] h-8 p-0.5 w-full sm:w-auto">
            <TabsTrigger value="all" className="h-7 text-xs flex-1 sm:flex-none px-4">
              All
              {pagination.total > 0 && (
                <span className="ml-1.5 opacity-60 text-[10px]">({pagination.total})</span>
              )}
            </TabsTrigger>
            <TabsTrigger value="trending" className="h-7 text-xs flex-1 sm:flex-none px-4">
              Trending
            </TabsTrigger>
            <TabsTrigger value="saved" className="h-7 text-xs flex-1 sm:flex-none px-4">
              Saved
              {savedPlaces.length > 0 && (
                <span className="ml-1.5 opacity-60 text-[10px]">({savedPlaces.length})</span>
              )}
            </TabsTrigger>
          </TabsList>

          {/* ── All Places ── */}
          <TabsContent value="all" className="mt-3 space-y-3">
            <PlaceFilters
              filters={filters}
              onSearch={handleSearch}
              onFilter={handleFilter}
              onSort={handleSort}
              onClearFilters={handleClearFilters}
              hasActiveFilters={hasActiveFilters}
            />

            {/* Count + spinner — fixed height so layout doesn't jump */}
            <div className="flex items-center gap-2 h-4">
              {!isLoading && pagination.total > 0 && (
                <p className="text-xs text-muted">
                  {pagination.total} place{pagination.total !== 1 ? "s" : ""}
                  {hasActiveFilters ? " (filtered)" : ""}
                </p>
              )}
              {isFetching && <Loader2 className="w-3 h-3 text-muted animate-spin" />}
            </div>

            {isError && !isLoading ? (
              <p className="text-sm text-muted text-center py-8">Failed to load places.</p>
            ) : (
              renderItems(
                places,
                isLoading,
                hasActiveFilters ? "No places match your filters." : "No places yet."
              )
            )}

            {/* Pagination */}
            {!isLoading && pagination.totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 pt-1">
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
          </TabsContent>

          {/* ── Trending ── */}
          <TabsContent value="trending" className="mt-3">
            {renderItems(trendingPlaces, trendingLoading, "No trending places right now.")}
          </TabsContent>

          {/* ── Saved ── */}
          <TabsContent value="saved" className="mt-3">
            {renderItems(savedPlaces, savedLoading, "No saved places yet. Tap ♥ on any place to save it.")}
          </TabsContent>
        </Tabs>

      </div>
    </ScrollArea>
  );
}