// src/features/places/components/PlaceFilters.jsx
import { Search, X, ArrowUpDown, Filter } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import {
  REGIONS,
  PLACE_TYPES,
  SAFETY_STATUSES,
  SORT_OPTIONS,
} from "../config/placeFormConfig";

// ── Region pill ───────────────────────────────────────────────────────────────
function RegionPill({ label, active, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "px-3 py-1 rounded-full text-xs font-medium border transition-all whitespace-nowrap shrink-0",
        active
          ? "bg-[var(--primary)] text-white border-[var(--primary)] shadow-sm"
          : "bg-card border-[var(--border)] text-muted hover:border-[var(--primary)] hover:text-[var(--primary)]",
      )}
    >
      {label}
    </button>
  );
}

// ── Active filter tag (removable) ─────────────────────────────────────────────
function FilterTag({ label, onRemove, color = "bg-blue-100 text-blue-700" }) {
  return (
    <button
      type="button"
      onClick={onRemove}
      className={cn(
        "flex items-center gap-1 px-2 py-0.5 rounded-full text-xs shrink-0 transition-opacity hover:opacity-70",
        color,
      )}
    >
      {label}
      <X className="w-2.5 h-2.5" />
    </button>
  );
}

export default function PlaceFilters({
  filters,
  onSearch,
  onFilter,
  onSort,
  onClearFilters,
  hasActiveFilters,
  showAdminFilters = false,
}) {
  const currentSort = SORT_OPTIONS.find((o) => o.id === filters.sortBy);
  const activeType = PLACE_TYPES.find((t) => t.id === filters.type);
  const activeSafety = SAFETY_STATUSES.find(
    (s) => s.id === filters.safetyStatus,
  );
  const activeVisibility =
    filters.isActive === true
      ? "Active"
      : filters.isActive === false
        ? "Inactive"
        : null;

  const extraCount = [
    filters.type,
    filters.safetyStatus,
    activeVisibility,
  ].filter(Boolean).length;

  return (
    <div className="space-y-2">
      {/* ── Row 1: search (capped width) · sort · filter dropdown ── */}
      <div className="flex items-center gap-2">
        {/* Search — max-w-xs keeps it compact on wide screens */}
        <div className="relative w-full max-w-xs">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted pointer-events-none" />
          <Input
            value={filters.search}
            onChange={(e) => onSearch(e.target.value)}
            placeholder="Search places…"
            className="pl-8 h-8 text-xs bg-card border-[var(--border)] text-theme placeholder:text-muted focus:border-[var(--primary)] pr-7"
          />
          {filters.search && (
            <button
              type="button"
              onClick={() => onSearch("")}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-muted hover:text-theme"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>

        {/* Sort */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              className="h-8 px-2.5 gap-1.5 border-[var(--border)] text-theme text-xs shrink-0"
            >
              <ArrowUpDown className="w-3 h-3" />
              <span className="hidden sm:inline">
                {currentSort?.label ?? "Sort"}
                {currentSort && (
                  <span className="ml-0.5">
                    {filters.order === "asc" ? " ↑" : " ↓"}
                  </span>
                )}
              </span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="start"
            className="w-44 bg-[var(--bg)] border-[var(--border)]"
          >
            <DropdownMenuLabel className="text-xs text-muted">
              Sort by
            </DropdownMenuLabel>
            {SORT_OPTIONS.map((opt) => (
              <DropdownMenuItem
                key={opt.id}
                className={cn(
                  "text-xs cursor-pointer text-theme",
                  filters.sortBy === opt.id &&
                    "text-[var(--primary)] font-semibold",
                )}
                onClick={() => {
                  const newOrder =
                    filters.sortBy === opt.id && filters.order === "desc"
                      ? "asc"
                      : "desc";
                  onSort(opt.id, newOrder);
                }}
              >
                {opt.label}
                {filters.sortBy === opt.id && (
                  <span className="ml-auto">
                    {filters.order === "asc" ? "↑" : "↓"}
                  </span>
                )}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Type / Safety / Visibility filters */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              className={cn(
                "h-8 px-2.5 gap-1.5 text-xs shrink-0",
                extraCount > 0
                  ? "border-[var(--primary)] text-[var(--primary)] bg-[var(--primary)]/5"
                  : "border-[var(--border)] text-theme",
              )}
            >
              <Filter className="w-3 h-3" />
              <span className="hidden sm:inline">Filter</span>
              {extraCount > 0 && (
                <span className="w-4 h-4 rounded-full bg-[var(--primary)] text-white text-[9px] flex items-center justify-center font-bold">
                  {extraCount}
                </span>
              )}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="start"
            className="w-48 bg-[var(--bg)] border-[var(--border)]"
          >
            <DropdownMenuLabel className="text-xs text-muted">
              Place Type
            </DropdownMenuLabel>
            {PLACE_TYPES.map((t) => (
              <DropdownMenuItem
                key={t.id}
                className={cn(
                  "text-xs cursor-pointer text-theme",
                  filters.type === t.id &&
                    "text-[var(--primary)] font-semibold",
                )}
                onClick={() =>
                  onFilter("type", filters.type === t.id ? "" : t.id)
                }
              >
                {t.label}
                {filters.type === t.id && <span className="ml-auto">✓</span>}
              </DropdownMenuItem>
            ))}

            <DropdownMenuSeparator />
            <DropdownMenuLabel className="text-xs text-muted">
              Safety
            </DropdownMenuLabel>
            {SAFETY_STATUSES.map((s) => (
              <DropdownMenuItem
                key={s.id}
                className={cn(
                  "text-xs cursor-pointer",
                  s.id === "safe" && "text-green-600",
                  s.id === "caution" && "text-amber-600",
                  s.id === "danger" && "text-red-600",
                  filters.safetyStatus === s.id && "font-semibold",
                )}
                onClick={() =>
                  onFilter(
                    "safetyStatus",
                    filters.safetyStatus === s.id ? "" : s.id,
                  )
                }
              >
                {s.label}
                {filters.safetyStatus === s.id && (
                  <span className="ml-auto">✓</span>
                )}
              </DropdownMenuItem>
            ))}

            {showAdminFilters && (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuLabel className="text-xs text-muted">
                  Visibility
                </DropdownMenuLabel>
                {[
                  { label: "Active only", value: true },
                  { label: "Inactive only", value: false },
                ].map(({ label, value }) => (
                  <DropdownMenuItem
                    key={String(value)}
                    className={cn(
                      "text-xs cursor-pointer text-theme",
                      filters.isActive === value &&
                        "text-[var(--primary)] font-semibold",
                    )}
                    onClick={() =>
                      onFilter(
                        "isActive",
                        filters.isActive === value ? undefined : value,
                      )
                    }
                  >
                    {label}
                    {filters.isActive === value && (
                      <span className="ml-auto">✓</span>
                    )}
                  </DropdownMenuItem>
                ))}
              </>
            )}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Clear all — only when filters are active */}
        {hasActiveFilters && (
          <button
            type="button"
            onClick={onClearFilters}
            className="text-xs text-red-500 hover:text-red-600 whitespace-nowrap shrink-0 transition-colors"
          >
            Clear
          </button>
        )}
      </div>

      {/* ── Row 2: region pills + active filter tags ── */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 scrollbar-none">
        {/* "All" deselects the region filter */}
        <RegionPill
          label="All"
          active={!filters.region}
          onClick={() => onFilter("region", "")}
        />

        {/* Each region pill: clicking it applies that region.
            Clicking the already-active one clears it back to "All". */}
        {REGIONS.map((r) => (
          <RegionPill
            key={r.id}
            label={r.label}
            active={filters.region === r.id}
            onClick={() =>
              onFilter("region", filters.region === r.id ? "" : r.id)
            }
          />
        ))}

        {/* Active filter tags */}
        {activeType && (
          <FilterTag
            label={activeType.label}
            onRemove={() => onFilter("type", "")}
            color="bg-blue-100 text-blue-700"
          />
        )}
        {activeSafety && (
          <FilterTag
            label={activeSafety.label}
            onRemove={() => onFilter("safetyStatus", "")}
            color="bg-amber-100 text-amber-700"
          />
        )}
        {activeVisibility && (
          <FilterTag
            label={activeVisibility}
            onRemove={() => onFilter("isActive", undefined)}
            color="bg-purple-100 text-purple-700"
          />
        )}
      </div>
    </div>
  );
}
