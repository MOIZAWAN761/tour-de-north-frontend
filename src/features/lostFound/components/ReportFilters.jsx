// src/features/lostFound/components/ReportFilters.jsx
import {
  Search,
  Filter,
  ArrowUpDown,
  X,
  SlidersHorizontal,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { ITEM_CATEGORIES, SORT_OPTIONS } from "../config/lostFoundConfig";

const LOST_STATUSES = ["active", "resolved", "expired"];
const FOUND_STATUSES = ["active", "resolved", "transferred"];

function FilterTag({ label, onRemove, color = "bg-blue-100 text-blue-700" }) {
  return (
    <button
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

export default function ReportFilters({
  filters,
  type = "lost", // "lost" | "found"
  showAdminFilters = false,
  hasActiveFilters = false,
  onSearch,
  onFilter,
  onSort,
  onClearFilters,
  placeholder,
}) {
  const currentSort = SORT_OPTIONS.find((o) => o.id === filters.sortBy);
  const statuses = type === "lost" ? LOST_STATUSES : FOUND_STATUSES;
  const locationKey = type === "lost" ? "lostLocation" : "foundLocation";
  const locationLabel = type === "lost" ? "Lost Location" : "Found Location";

  return (
    <div className="space-y-2">
      {/* ── Row 1: search + sort + filter ── */}
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted pointer-events-none" />
          <Input
            value={filters.search}
            onChange={(e) => onSearch(e.target.value)}
            placeholder={placeholder ?? `Search ${type} items…`}
            className="pl-9 h-9 text-sm bg-card border-[var(--border)] text-theme placeholder:text-muted focus:border-[var(--primary)]"
          />
          {filters.search && (
            <button
              onClick={() => onSearch("")}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-muted hover:text-theme"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Sort */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              className="h-9 gap-1.5 border-[var(--border)] text-muted hover:text-theme shrink-0"
            >
              <ArrowUpDown className="w-3.5 h-3.5" />
              <span className="hidden sm:inline text-xs">
                {currentSort?.label ?? "Sort"}
              </span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            className="bg-[var(--bg)] border-[var(--border)] min-w-[160px]"
          >
            <DropdownMenuLabel className="text-xs text-muted">
              Sort by
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            {SORT_OPTIONS.filter(
              (o) => !(type === "lost" && o.id === "found_date"),
            )
              .filter((o) => !(type === "found" && o.id === "lost_date"))
              .map((o) => (
                <DropdownMenuItem
                  key={o.id}
                  onClick={() => onSort(o.id, "desc")}
                  className={cn(
                    "text-xs cursor-pointer text-theme",
                    filters.sortBy === o.id &&
                      "font-semibold text-[var(--primary)]",
                  )}
                >
                  {filters.sortBy === o.id ? "✓ " : ""}
                  {o.label}
                </DropdownMenuItem>
              ))}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Filter */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              className={cn(
                "h-9 gap-1.5 border-[var(--border)] shrink-0",
                hasActiveFilters
                  ? "text-[var(--primary)] border-[var(--primary)]"
                  : "text-muted hover:text-theme",
              )}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span className="hidden sm:inline text-xs">Filter</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            className="bg-[var(--bg)] border-[var(--border)] min-w-[200px]"
          >
            {/* Category */}
            <DropdownMenuLabel className="text-xs text-muted">
              Category
            </DropdownMenuLabel>
            {ITEM_CATEGORIES.map((c) => (
              <DropdownMenuItem
                key={c.id}
                onClick={() =>
                  onFilter(
                    "itemCategory",
                    filters.itemCategory === c.id ? "" : c.id,
                  )
                }
                className={cn(
                  "text-xs cursor-pointer text-theme",
                  filters.itemCategory === c.id &&
                    "font-semibold text-[var(--primary)]",
                )}
              >
                {filters.itemCategory === c.id ? "✓ " : ""}
                {c.icon} {c.label}
              </DropdownMenuItem>
            ))}

            {/* Admin-only: Status filter */}
            {showAdminFilters && (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuLabel className="text-xs text-muted">
                  Status
                </DropdownMenuLabel>
                {statuses.map((s) => (
                  <DropdownMenuItem
                    key={s}
                    onClick={() =>
                      onFilter("status", filters.status === s ? "" : s)
                    }
                    className={cn(
                      "text-xs cursor-pointer text-theme capitalize",
                      filters.status === s &&
                        "font-semibold text-[var(--primary)]",
                    )}
                  >
                    {filters.status === s ? "✓ " : ""}
                    {s}
                  </DropdownMenuItem>
                ))}
              </>
            )}

            {hasActiveFilters && (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={onClearFilters}
                  className="text-xs cursor-pointer text-red-500"
                >
                  Clear all filters
                </DropdownMenuItem>
              </>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* ── Category pills row ── */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 scrollbar-none">
        <button
          onClick={() => onFilter("itemCategory", "")}
          className={cn(
            "px-3 py-1 rounded-full text-xs font-medium border transition-all whitespace-nowrap shrink-0",
            !filters.itemCategory
              ? "bg-[var(--primary)] text-white border-[var(--primary)]"
              : "bg-card border-[var(--border)] text-muted hover:border-[var(--primary)] hover:text-[var(--primary)]",
          )}
        >
          All
        </button>
        {ITEM_CATEGORIES.map((c) => (
          <button
            key={c.id}
            onClick={() =>
              onFilter(
                "itemCategory",
                filters.itemCategory === c.id ? "" : c.id,
              )
            }
            className={cn(
              "px-3 py-1 rounded-full text-xs font-medium border transition-all whitespace-nowrap shrink-0",
              filters.itemCategory === c.id
                ? "bg-[var(--primary)] text-white border-[var(--primary)]"
                : "bg-card border-[var(--border)] text-muted hover:border-[var(--primary)] hover:text-[var(--primary)]",
            )}
          >
            {c.icon} {c.label}
          </button>
        ))}
      </div>

      {/* ── Active filter tags ── */}
      {hasActiveFilters && (
        <div className="flex items-center gap-1.5 flex-wrap">
          {filters.itemCategory && (
            <FilterTag
              label={
                ITEM_CATEGORIES.find((c) => c.id === filters.itemCategory)
                  ?.label ?? filters.itemCategory
              }
              color="bg-blue-100 text-blue-700"
              onRemove={() => onFilter("itemCategory", "")}
            />
          )}
          {filters[locationKey] && (
            <FilterTag
              label={`${locationLabel}: ${filters[locationKey]}`}
              color="bg-purple-100 text-purple-700"
              onRemove={() => onFilter(locationKey, "")}
            />
          )}
          {filters.dateFrom && (
            <FilterTag
              label={`From: ${filters.dateFrom}`}
              color="bg-green-100 text-green-700"
              onRemove={() => onFilter("dateFrom", "")}
            />
          )}
          {filters.dateTo && (
            <FilterTag
              label={`To: ${filters.dateTo}`}
              color="bg-green-100 text-green-700"
              onRemove={() => onFilter("dateTo", "")}
            />
          )}
          {showAdminFilters && filters.status && (
            <FilterTag
              label={`Status: ${filters.status}`}
              color="bg-amber-100 text-amber-700"
              onRemove={() => onFilter("status", "")}
            />
          )}
          {filters.myItemsOnly && (
            <FilterTag
              label="My Reports"
              color="bg-[var(--primary)]/10 text-[var(--primary)]"
              onRemove={() => onFilter("myItemsOnly", false)}
            />
          )}
          <button
            onClick={onClearFilters}
            className="text-[11px] text-muted hover:text-red-500 transition-colors ml-1"
          >
            Clear all
          </button>
        </div>
      )}
    </div>
  );
}
