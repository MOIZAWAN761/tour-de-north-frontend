// src/features/lostFound/pages/LostFoundPage.jsx
// Main entry point for users. Two tabs: Lost Items | Found Items
// Each tab:
//  - List with filters + sort
//  - "My Reports" toggle shows only own items
//  - "Resolved" button shows inactive/resolved items
//  - Create report button
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import {
  Plus,
  LayoutGrid,
  List,
  Loader2,
  SearchX,
  CheckCircle2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import ReportCard, { ReportListItem } from "../components/ReportCard";
import ReportFilters from "../components/ReportFilters";
import ReportFormSheet from "../components/ReportFormSheet";
import { useLostReports } from "../hooks/useLostReports";
import { useFoundReports } from "../hooks/useFoundReports";

/* ── helpers ─────────────────────────────────────────────────────────────── */
function Tab({ label, active, onClick }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "px-5 py-2.5 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap",
        active
          ? "text-[var(--primary)] border-[var(--primary)]"
          : "text-muted border-transparent hover:text-theme",
      )}
    >
      {label}
    </button>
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

function SkeletonList({ count = 6 }) {
  return (
    <div className="space-y-2">
      {Array.from({ length: count }).map((_, i) => (
        <Skeleton key={i} className="h-24 w-full rounded-xl" />
      ))}
    </div>
  );
}

/* ── Lost items inner tab ─────────────────────────────────────────────────── */
function LostTab() {
  const navigate = useNavigate();
  const [showCreateSheet, setShowCreateSheet] = useState(false);
  const [viewMode, setViewMode] = useState("list");
  const [showResolved, setShowResolved] = useState(false);

  const hook = useLostReports();

  // Toggle between active and resolved view
  const handleResolvedToggle = () => {
    setShowResolved(!showResolved);
    hook.handleFilter("status", showResolved ? "active" : "");
    hook.handleFilter("myItemsOnly", !showResolved);
  };

  const handleCreate = async (formData) => {
    try {
      const result = await hook.handleCreate(formData);
      setShowCreateSheet(false);
      navigate(`/home/lost-found/lost/${result.data?.id ?? result.id}`);
    } catch (err) {
      toast.error(err?.data?.message || "Failed to submit report");
    }
  };

  const isBusy = hook.isFetching && !hook.isLoading;

  return (
    <div className="space-y-4">
      {/* ── Toolbar ── */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2">
          {/* My Reports toggle */}
          <Button
            variant="outline"
            size="sm"
            onClick={hook.toggleMyItems}
            className={cn(
              "h-8 text-xs border-[var(--border)]",
              hook.filters.myItemsOnly
                ? "bg-[var(--primary)] text-white border-[var(--primary)]"
                : "text-muted hover:text-theme",
            )}
          >
            My Reports
          </Button>

          {/* Resolved / inactive toggle */}
          <Button
            variant="outline"
            size="sm"
            onClick={handleResolvedToggle}
            className={cn(
              "h-8 gap-1 text-xs border-[var(--border)]",
              showResolved
                ? "text-emerald-600 border-emerald-200 bg-emerald-50"
                : "text-muted hover:text-theme",
            )}
          >
            <CheckCircle2 className="w-3 h-3" />
            {showResolved ? "Active Reports" : "Resolved / Mine"}
          </Button>
        </div>

        <div className="flex items-center gap-2">
          {/* View toggle */}
          <div className="hidden sm:flex items-center border border-[var(--border)] rounded-lg overflow-hidden h-8">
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
          </div>

          <Button
            size="sm"
            onClick={() => setShowCreateSheet(true)}
            className="h-8 gap-1.5 bg-red-600 hover:bg-red-700 text-white text-xs"
          >
            <Plus className="w-3.5 h-3.5" />
            Report Lost
          </Button>
        </div>
      </div>

      {/* ── Filters ── */}
      <ReportFilters
        type="lost"
        filters={hook.filters}
        hasActiveFilters={hook.hasActiveFilters}
        onSearch={hook.handleSearch}
        onFilter={hook.handleFilter}
        onSort={hook.handleSort}
        onClearFilters={hook.handleClearFilters}
      />

      {/* ── Count ── */}
      <div className="flex items-center gap-2">
        <p className="text-xs text-muted">
          {hook.pagination.total} report{hook.pagination.total !== 1 ? "s" : ""}
        </p>
        {isBusy && <Loader2 className="w-3 h-3 text-muted animate-spin" />}
      </div>

      {/* ── List ── */}
      {hook.isLoading ? (
        <SkeletonList />
      ) : hook.isError ? (
        <p className="text-center text-muted py-16 text-sm">
          Failed to load reports.
        </p>
      ) : hook.reports.length === 0 ? (
        <div className="text-center py-16">
          <SearchX className="w-10 h-10 text-muted/30 mx-auto mb-3" />
          <p className="text-muted text-sm font-medium">No lost items found</p>
          {hook.hasActiveFilters && (
            <button
              onClick={hook.handleClearFilters}
              className="mt-2 text-xs text-[var(--primary)] hover:underline"
            >
              Clear filters
            </button>
          )}
        </div>
      ) : viewMode === "list" ? (
        <div
          className={cn(
            "space-y-2 transition-opacity",
            isBusy && "opacity-50 pointer-events-none",
          )}
        >
          {hook.reports.map((r) => (
            <ReportListItem
              key={r.id}
              report={r}
              type="lost"
              onClick={(id) => navigate(`/home/lost-found/lost/${id}`)}
            />
          ))}
        </div>
      ) : (
        <div
          className={cn(
            "grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 transition-opacity",
            isBusy && "opacity-50 pointer-events-none",
          )}
        >
          {hook.reports.map((r) => (
            <ReportCard
              key={r.id}
              report={r}
              type="lost"
              onClick={(id) => navigate(`/home/lost-found/lost/${id}`)}
            />
          ))}
        </div>
      )}

      <Pagination pagination={hook.pagination} onPage={hook.handlePage} />

      <ReportFormSheet
        open={showCreateSheet}
        onOpenChange={setShowCreateSheet}
        type="lost"
        onSubmit={handleCreate}
        isLoading={hook.isCreating}
      />
    </div>
  );
}

/* ── Found items inner tab ─────────────────────────────────────────────────── */
function FoundTab() {
  const navigate = useNavigate();
  const [showCreateSheet, setShowCreateSheet] = useState(false);
  const [viewMode, setViewMode] = useState("list");
  const [showResolved, setShowResolved] = useState(false);

  const hook = useFoundReports();

  const handleResolvedToggle = () => {
    setShowResolved(!showResolved);
    hook.handleFilter("status", showResolved ? "active" : "");
    hook.handleFilter("myItemsOnly", !showResolved);
  };

  const handleCreate = async (formData) => {
    try {
      const result = await hook.handleCreate(formData);
      setShowCreateSheet(false);
      navigate(`/home/lost-found/found/${result.data?.id ?? result.id}`);
    } catch (err) {
      toast.error(err?.data?.message || "Failed to submit report");
    }
  };

  const isBusy = hook.isFetching && !hook.isLoading;

  return (
    <div className="space-y-4">
      {/* ── Toolbar ── */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={hook.toggleMyItems}
            className={cn(
              "h-8 text-xs border-[var(--border)]",
              hook.filters.myItemsOnly
                ? "bg-[var(--primary)] text-white border-[var(--primary)]"
                : "text-muted hover:text-theme",
            )}
          >
            My Reports
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={handleResolvedToggle}
            className={cn(
              "h-8 gap-1 text-xs border-[var(--border)]",
              showResolved
                ? "text-emerald-600 border-emerald-200 bg-emerald-50"
                : "text-muted hover:text-theme",
            )}
          >
            <CheckCircle2 className="w-3 h-3" />
            {showResolved ? "Active Reports" : "Resolved / Mine"}
          </Button>
        </div>

        <div className="flex items-center gap-2">
          <div className="hidden sm:flex items-center border border-[var(--border)] rounded-lg overflow-hidden h-8">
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
          </div>

          <Button
            size="sm"
            onClick={() => setShowCreateSheet(true)}
            className="h-8 gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs"
          >
            <Plus className="w-3.5 h-3.5" />
            Report Found
          </Button>
        </div>
      </div>

      {/* ── Filters ── */}
      <ReportFilters
        type="found"
        filters={hook.filters}
        hasActiveFilters={hook.hasActiveFilters}
        onSearch={hook.handleSearch}
        onFilter={hook.handleFilter}
        onSort={hook.handleSort}
        onClearFilters={hook.handleClearFilters}
      />

      {/* ── Count ── */}
      <div className="flex items-center gap-2">
        <p className="text-xs text-muted">
          {hook.pagination.total} report{hook.pagination.total !== 1 ? "s" : ""}
        </p>
        {isBusy && <Loader2 className="w-3 h-3 text-muted animate-spin" />}
      </div>

      {/* ── List ── */}
      {hook.isLoading ? (
        <SkeletonList />
      ) : hook.isError ? (
        <p className="text-center text-muted py-16 text-sm">
          Failed to load reports.
        </p>
      ) : hook.reports.length === 0 ? (
        <div className="text-center py-16">
          <SearchX className="w-10 h-10 text-muted/30 mx-auto mb-3" />
          <p className="text-muted text-sm font-medium">
            No found items reported
          </p>
          {hook.hasActiveFilters && (
            <button
              onClick={hook.handleClearFilters}
              className="mt-2 text-xs text-[var(--primary)] hover:underline"
            >
              Clear filters
            </button>
          )}
        </div>
      ) : viewMode === "list" ? (
        <div
          className={cn(
            "space-y-2 transition-opacity",
            isBusy && "opacity-50 pointer-events-none",
          )}
        >
          {hook.reports.map((r) => (
            <ReportListItem
              key={r.id}
              report={r}
              type="found"
              onClick={(id) => navigate(`/home/lost-found/found/${id}`)}
            />
          ))}
        </div>
      ) : (
        <div
          className={cn(
            "grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 transition-opacity",
            isBusy && "opacity-50 pointer-events-none",
          )}
        >
          {hook.reports.map((r) => (
            <ReportCard
              key={r.id}
              report={r}
              type="found"
              onClick={(id) => navigate(`/home/lost-found/found/${id}`)}
            />
          ))}
        </div>
      )}

      <Pagination pagination={hook.pagination} onPage={hook.handlePage} />

      <ReportFormSheet
        open={showCreateSheet}
        onOpenChange={setShowCreateSheet}
        type="found"
        onSubmit={handleCreate}
        isLoading={hook.isCreating}
      />
    </div>
  );
}

/* ── Main export ─────────────────────────────────────────────────────────── */
export default function LostFoundPage() {
  const [activeTab, setActiveTab] = useState("lost");

  return (
    <div className="space-y-4 pb-8">
      {/* ── Header ── */}
      <div>
        <h1 className="text-xl font-heading font-bold text-theme">
          Lost &amp; Found
        </h1>
        <p className="text-xs text-muted mt-0.5">
          Report lost or found items. Claims go directly to the owner.
        </p>
      </div>

      {/* ── Tabs ── */}
      <div className="flex border-b border-[var(--border)]">
        <Tab
          label="🔴 Lost Items"
          active={activeTab === "lost"}
          onClick={() => setActiveTab("lost")}
        />
        <Tab
          label="🟢 Found Items"
          active={activeTab === "found"}
          onClick={() => setActiveTab("found")}
        />
      </div>

      {/* ── Tab content ── */}
      {activeTab === "lost" && <LostTab />}
      {activeTab === "found" && <FoundTab />}
    </div>
  );
}
