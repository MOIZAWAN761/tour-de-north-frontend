// src/features/jeeps/components/JeepFilters.jsx
import { Search, X, ArrowUpDown, Filter } from "lucide-react";
import { Input }  from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuTrigger, DropdownMenuSeparator, DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { REGIONS, SORT_OPTIONS, CAPACITY_FILTERS } from "../config/jeepFormConfig";

function RegionPill({ label, active, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "px-3 py-1 rounded-full text-xs font-medium border transition-all whitespace-nowrap shrink-0",
        active
          ? "bg-[var(--primary)] text-white border-[var(--primary)] shadow-sm"
          : "bg-card border-[var(--border)] text-muted hover:border-[var(--primary)] hover:text-[var(--primary)]"
      )}
    >
      {label}
    </button>
  );
}

function FilterTag({ label, onRemove, color = "bg-blue-100 text-blue-700" }) {
  return (
    <button
      type="button"
      onClick={onRemove}
      className={cn(
        "flex items-center gap-1 px-2 py-0.5 rounded-full text-xs shrink-0 transition-opacity hover:opacity-70",
        color
      )}
    >
      {label}
      <X className="w-2.5 h-2.5" />
    </button>
  );
}

export default function JeepFilters({
  filters,
  onSearch,
  onFilter,
  onSort,
  onClearFilters,
  hasActiveFilters,
  showAdminFilters = false,
  placeholder = "Search jeeps…",
}) {
  const currentSort = SORT_OPTIONS.find((o) => o.id === filters.sortBy);

  const activeVisibility =
    filters.isActive === true  ? "Active only"   :
    filters.isActive === false ? "Inactive only"  : null;

  const activeAvailability =
    filters.isAvailable === true  ? "Available only"   :
    filters.isAvailable === false ? "Unavailable only"  : null;

  const activeCapacity = filters.capacity
    ? CAPACITY_FILTERS.find(c => c.id === filters.capacity)?.label
    : null;

  return (
    <div className="space-y-2">
      {/* ── Row 1: search + sort + filter ── */}
      <div className="flex items-center gap-2">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted pointer-events-none" />
          <Input
            value={filters.search}
            onChange={(e) => onSearch(e.target.value)}
            placeholder={placeholder}
            className="pl-9 h-9 text-sm bg-card border-[var(--border)] text-theme placeholder:text-muted focus:border-[var(--primary)]"
          />
        </div>

        {/* Sort */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm"
              className="h-9 gap-1.5 border-[var(--border)] text-muted hover:text-theme shrink-0">
              <ArrowUpDown className="w-3.5 h-3.5" />
              <span className="hidden sm:inline text-xs">{currentSort?.label ?? "Sort"}</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="bg-[var(--bg)] border-[var(--border)] min-w-[160px]">
            <DropdownMenuLabel className="text-xs text-muted">Sort by</DropdownMenuLabel>
            <DropdownMenuSeparator />
            {SORT_OPTIONS.map((o) => (
              <DropdownMenuItem key={o.id}
                onClick={() => onSort(o.id, "desc")}
                className={cn(
                  "text-xs cursor-pointer text-theme",
                  filters.sortBy === o.id && "font-semibold text-[var(--primary)]"
                )}>
                {o.label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Filter */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm"
              className={cn(
                "h-9 gap-1.5 border-[var(--border)] shrink-0",
                hasActiveFilters
                  ? "text-[var(--primary)] border-[var(--primary)]"
                  : "text-muted hover:text-theme"
              )}>
              <Filter className="w-3.5 h-3.5" />
              <span className="hidden sm:inline text-xs">Filter</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="bg-[var(--bg)] border-[var(--border)] min-w-[180px]">

            {/* Capacity */}
            <DropdownMenuLabel className="text-xs text-muted">Seat Capacity</DropdownMenuLabel>
            {CAPACITY_FILTERS.map((c) => (
              <DropdownMenuItem key={c.id}
                onClick={() => onFilter("capacity", filters.capacity === c.id ? "" : c.id)}
                className={cn(
                  "text-xs cursor-pointer text-theme",
                  filters.capacity === c.id && "font-semibold text-[var(--primary)]"
                )}>
                {filters.capacity === c.id ? "✓ " : ""}{c.label}
              </DropdownMenuItem>
            ))}

            {/* Admin-only filters */}
            {showAdminFilters && (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuLabel className="text-xs text-muted">Availability</DropdownMenuLabel>
                <DropdownMenuItem
                  onClick={() => onFilter("isAvailable", filters.isAvailable === true ? undefined : true)}
                  className={cn("text-xs cursor-pointer text-theme", filters.isAvailable === true && "font-semibold text-[var(--primary)]")}>
                  {filters.isAvailable === true ? "✓ " : ""}Available only
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => onFilter("isAvailable", filters.isAvailable === false ? undefined : false)}
                  className={cn("text-xs cursor-pointer text-theme", filters.isAvailable === false && "font-semibold text-[var(--primary)]")}>
                  {filters.isAvailable === false ? "✓ " : ""}Unavailable only
                </DropdownMenuItem>

                <DropdownMenuSeparator />
                <DropdownMenuLabel className="text-xs text-muted">Status</DropdownMenuLabel>
                <DropdownMenuItem
                  onClick={() => onFilter("isActive", filters.isActive === true ? undefined : true)}
                  className={cn("text-xs cursor-pointer text-theme", filters.isActive === true && "font-semibold text-[var(--primary)]")}>
                  {filters.isActive === true ? "✓ " : ""}Active only
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => onFilter("isActive", filters.isActive === false ? undefined : false)}
                  className={cn("text-xs cursor-pointer text-theme", filters.isActive === false && "font-semibold text-[var(--primary)]")}>
                  {filters.isActive === false ? "✓ " : ""}Inactive only
                </DropdownMenuItem>
              </>
            )}

            {hasActiveFilters && (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={onClearFilters} className="text-xs cursor-pointer text-red-500">
                  Clear all filters
                </DropdownMenuItem>
              </>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* ── Row 2: region pills ── */}
      <div className="flex items-center gap-2 overflow-x-auto pb-0.5 scrollbar-none">
        <RegionPill label="All Regions" active={!filters.region} onClick={() => onFilter("region", "")} />
        {REGIONS.map((r) => (
          <RegionPill key={r.id} label={r.label}
            active={filters.region === r.id}
            onClick={() => onFilter("region", filters.region === r.id ? "" : r.id)} />
        ))}
      </div>

      {/* ── Active filter tags ── */}
      {hasActiveFilters && (
        <div className="flex items-center gap-1.5 flex-wrap">
          {activeCapacity && (
            <FilterTag label={activeCapacity} color="bg-blue-100 text-blue-700"
              onRemove={() => onFilter("capacity", "")} />
          )}
          {activeAvailability && (
            <FilterTag label={activeAvailability} color="bg-emerald-100 text-emerald-700"
              onRemove={() => onFilter("isAvailable", undefined)} />
          )}
          {activeVisibility && (
            <FilterTag label={activeVisibility} color="bg-amber-100 text-amber-700"
              onRemove={() => onFilter("isActive", undefined)} />
          )}
          <button onClick={onClearFilters} className="text-[11px] text-muted hover:text-red-500 transition-colors ml-1">
            Clear all
          </button>
        </div>
      )}
    </div>
  );
}