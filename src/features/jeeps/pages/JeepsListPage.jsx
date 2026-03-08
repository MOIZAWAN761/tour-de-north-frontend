// src/features/jeeps/pages/JeepsListPage.jsx
import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { LayoutGrid, List } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Button  } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import JeepCard, { JeepListItem } from "../components/JeepCard";
import JeepFilters   from "../components/JeepFilters";
import { useJeeps } from "../hooks/useJeeps";
import {
  useGetTrendingJeepsQuery,
  useGetSavedJeepsQuery,
  useSaveJeepMutation,
  useUnsaveJeepMutation,
} from "@/store/api/jeepsApi";
import { toast } from "sonner";

// ── Skeleton grid ─────────────────────────────────────────────────────────────
function SkeletonGrid({ count = 10 }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="bg-card border border-[var(--border)] rounded-xl overflow-hidden">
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

// ── Tab button ────────────────────────────────────────────────────────────────
function Tab({ label, active, onClick }) {
  return (
    <button onClick={onClick}
      className={cn(
        "px-4 py-2 text-sm font-medium border-b-2 transition-colors whitespace-nowrap",
        active
          ? "text-[var(--primary)] border-[var(--primary)]"
          : "text-muted border-transparent hover:text-theme"
      )}>
      {label}
    </button>
  );
}

// ── Pagination ────────────────────────────────────────────────────────────────
function Pagination({ pagination, onPage }) {
  if (!pagination || pagination.totalPages <= 1) return null;
  return (
    <div className="flex items-center justify-center gap-2 mt-6">
      <Button variant="outline" size="sm" disabled={pagination.page <= 1}
        onClick={() => onPage(pagination.page - 1)}
        className="h-8 px-3 text-xs border-[var(--border)] text-theme">← Prev</Button>
      <span className="text-xs text-muted">
        {pagination.page} / {pagination.totalPages}
      </span>
      <Button variant="outline" size="sm" disabled={pagination.page >= pagination.totalPages}
        onClick={() => onPage(pagination.page + 1)}
        className="h-8 px-3 text-xs border-[var(--border)] text-theme">Next →</Button>
    </div>
  );
}

export default function JeepsListPage() {
  const navigate    = useNavigate();
  const [tab, setTab]         = useState("all");    // "all" | "trending" | "saved"
  const [viewMode, setViewMode] = useState("grid");

  const {
    jeeps, pagination, filters,
    isLoading, isFetching, isError, hasActiveFilters,
    handleSearch, handleFilter, handleSort, handlePage, handleClearFilters,
    handleSave, handleUnsave,
  } = useJeeps();

  // Trending
  const { data: trendingData, isLoading: trendingLoading } = useGetTrendingJeepsQuery(20, {
    skip: tab !== "trending",
  });
  const trendingJeeps = trendingData?.data ?? [];

  // Saved
  const { data: savedData, isLoading: savedLoading } = useGetSavedJeepsQuery({}, {
    skip: tab !== "saved",
  });
  const savedJeeps = savedData?.data ?? [];

  const [saveJeep]   = useSaveJeepMutation();
  const [unsaveJeep] = useUnsaveJeepMutation();

  const quickSave = async (jeepId) => {
    try { await saveJeep(jeepId).unwrap(); toast.success("Saved!"); }
    catch { toast.error("Failed to save"); }
  };
  const quickUnsave = async (jeepId) => {
    try { await unsaveJeep(jeepId).unwrap(); toast.success("Removed"); }
    catch { toast.error("Failed"); }
  };

  const goToJeep = (jeepId) => navigate(`/home/jeeps/${jeepId}`);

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
        <h1 className="text-xl font-heading font-bold text-theme">Jeep Rentals</h1>
        <div className="hidden sm:flex items-center border border-[var(--border)] rounded-lg overflow-hidden h-8">
          <button onClick={() => setViewMode("grid")}
            className={cn("px-2 h-full transition-colors",
              viewMode === "grid" ? "bg-[var(--primary)] text-white" : "text-muted hover:text-theme")}>
            <LayoutGrid className="w-3.5 h-3.5" />
          </button>
          <button onClick={() => setViewMode("list")}
            className={cn("px-2 h-full transition-colors",
              viewMode === "list" ? "bg-[var(--primary)] text-white" : "text-muted hover:text-theme")}>
            <List className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* ── Tabs ── */}
      <div className="flex border-b border-[var(--border)] -mb-2">
        <Tab label="All Jeeps" active={tab === "all"}      onClick={() => setTab("all")} />
        <Tab label="Trending"  active={tab === "trending"} onClick={() => setTab("trending")} />
        <Tab label="Saved"     active={tab === "saved"}    onClick={() => setTab("saved")} />
      </div>

      {/* ── All jeeps tab ── */}
      {tab === "all" && (
        <>
          <JeepFilters
            filters={filters}
            onSearch={handleSearch}
            onFilter={handleFilter}
            onSort={handleSort}
            onClearFilters={handleClearFilters}
            hasActiveFilters={hasActiveFilters}
          />

          <p className="text-xs text-muted">
            {pagination.total} jeep{pagination.total !== 1 ? "s" : ""} found
          </p>

          {isLoading ? <SkeletonGrid /> : isError ? (
            <p className="text-center text-muted py-16 text-sm">Failed to load jeeps.</p>
          ) : jeeps.length === 0 ? (
            <div className="text-center py-16">
              <p className="text-muted text-sm">No jeeps found.</p>
              {hasActiveFilters && (
                <button onClick={handleClearFilters}
                  className="mt-2 text-xs text-[var(--primary)] hover:underline">Clear filters</button>
              )}
            </div>
          ) : viewMode === "grid" ? (
            <div className={gridClass}>
              {jeeps.map((jeep) => (
                <JeepCard key={jeep.id} jeep={jeep}
                  onClick={goToJeep} onSave={quickSave} onUnsave={quickUnsave} showSave />
              ))}
            </div>
          ) : (
            <div className={listClass}>
              {jeeps.map((jeep) => (
                <JeepListItem key={jeep.id} jeep={jeep}
                  onClick={goToJeep} onSave={quickSave} onUnsave={quickUnsave} showSave />
              ))}
            </div>
          )}

          <Pagination pagination={pagination} onPage={handlePage} />
        </>
      )}

      {/* ── Trending tab ── */}
      {tab === "trending" && (
        <>
          {trendingLoading ? <SkeletonGrid count={10} /> : (
            trendingJeeps.length === 0
              ? <p className="text-center py-16 text-muted text-sm">No trending jeeps yet.</p>
              : (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
                  {trendingJeeps.map((jeep) => (
                    <JeepCard key={jeep.id} jeep={jeep}
                      onClick={goToJeep} onSave={quickSave} onUnsave={quickUnsave} showSave />
                  ))}
                </div>
              )
          )}
        </>
      )}

      {/* ── Saved tab ── */}
      {tab === "saved" && (
        <>
          {savedLoading ? (
            <div className="space-y-1.5">
              {[1,2,3].map((i) => <Skeleton key={i} className="h-20 w-full rounded-xl" />)}
            </div>
          ) : savedJeeps.length === 0 ? (
            <div className="text-center py-16">
              <p className="text-muted text-sm">No saved jeeps yet.</p>
              <button onClick={() => setTab("all")}
                className="mt-2 text-xs text-[var(--primary)] hover:underline">Browse jeeps</button>
            </div>
          ) : (
            <div className="space-y-1.5">
              {savedJeeps.map((jeep) => (
                <JeepListItem key={jeep.id} jeep={jeep}
                  onClick={goToJeep} onSave={quickSave} onUnsave={quickUnsave} showSave />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}