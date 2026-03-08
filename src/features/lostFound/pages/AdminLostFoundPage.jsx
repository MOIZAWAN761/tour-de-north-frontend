// src/features/lostFound/pages/AdminLostFoundPage.jsx
//
// ADMIN SIDE — Main entry page
// Two tabs: Lost Items | Found Items
// Admin sees ALL statuses (active, resolved, expired, transferred)
// Filters: search, category, location, date, status
//
import { useState, useRef, useDeferredValue } from "react";
import { useNavigate } from "react-router-dom";
import { Loader2, SearchX, LayoutGrid, List } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import ReportCard, { ReportListItem } from "../components/ReportCard";
import ReportFilters from "../components/ReportFilters";
import { useAdminLostReports } from "../hooks/useAdminLostReports";
import { useAdminFoundReports } from "../hooks/useAdminFoundReports";

/* ── Helpers ─────────────────────────────────────────────────────────────── */
function Tab({ label, active, onClick, count }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex items-center gap-1.5 px-5 py-2.5 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap",
        active
          ? "text-[var(--primary)] border-[var(--primary)]"
          : "text-muted border-transparent hover:text-theme",
      )}
    >
      {label}
      {count != null && (
        <span
          className={cn(
            "px-1.5 py-0.5 rounded-full text-[10px] font-bold",
            active
              ? "bg-[var(--primary)] text-white"
              : "bg-[var(--border)] text-muted",
          )}
        >
          {count}
        </span>
      )}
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

/* ── Admin status filter pills ────────────────────────────────────────────── */
function StatusPills({ current, onChange, type }) {
  const pills =
    type === "lost"
      ? ["", "active", "resolved", "expired"]
      : ["", "active", "resolved", "transferred"];

  const labels = {
    "": "All",
    active: "Active",
    resolved: "Resolved",
    expired: "Expired",
    transferred: "Transferred",
  };
  const colors = {
    "": "bg-[var(--border)] text-muted",
    active: "bg-emerald-100 text-emerald-700",
    resolved: "bg-blue-100 text-blue-700",
    expired: "bg-gray-100 text-gray-500",
    transferred: "bg-amber-100 text-amber-700",
  };

  return (
    <div className="flex items-center gap-1.5 flex-wrap">
      {pills.map((s) => (
        <button
          key={s}
          onClick={() => onChange(s)}
          className={cn(
            "px-3 py-1 rounded-full text-xs font-semibold border transition-all",
            current === s
              ? cn(colors[s], "ring-2 ring-offset-1 ring-[var(--primary)]/30")
              : cn(colors[s], "opacity-60 hover:opacity-100"),
          )}
        >
          {labels[s]}
        </button>
      ))}
    </div>
  );
}

/* ── Lost Reports tab ─────────────────────────────────────────────────────── */
function AdminLostTab() {
  const navigate = useNavigate();
  const [viewMode, setViewMode] = useState("list");
  const hook = useAdminLostReports();
  const isBusy = hook.isFetching && !hook.isLoading;

  return (
    <div className="space-y-4">
      {/* ── Toolbar ── */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <StatusPills
          type="lost"
          current={hook.filters.status}
          onChange={(s) => hook.handleFilter("status", s)}
        />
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
      </div>

      {/* ── Filters ── */}
      <ReportFilters
        type="lost"
        filters={hook.filters}
        showAdminFilters={false} // status is via pills above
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
            No lost reports found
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
              type="lost"
              onClick={(id) => navigate(`/admin/lost-found/lost/${id}`)}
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
              onClick={(id) => navigate(`/admin/lost-found/lost/${id}`)}
            />
          ))}
        </div>
      )}

      <Pagination pagination={hook.pagination} onPage={hook.handlePage} />
    </div>
  );
}

/* ── Found Reports tab ─────────────────────────────────────────────────────── */
function AdminFoundTab() {
  const navigate = useNavigate();
  const [viewMode, setViewMode] = useState("list");
  const hook = useAdminFoundReports();
  const isBusy = hook.isFetching && !hook.isLoading;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <StatusPills
          type="found"
          current={hook.filters.status}
          onChange={(s) => hook.handleFilter("status", s)}
        />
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
      </div>

      <ReportFilters
        type="found"
        filters={hook.filters}
        showAdminFilters={false}
        hasActiveFilters={hook.hasActiveFilters}
        onSearch={hook.handleSearch}
        onFilter={hook.handleFilter}
        onSort={hook.handleSort}
        onClearFilters={hook.handleClearFilters}
      />

      <div className="flex items-center gap-2">
        <p className="text-xs text-muted">
          {hook.pagination.total} report{hook.pagination.total !== 1 ? "s" : ""}
        </p>
        {isBusy && <Loader2 className="w-3 h-3 text-muted animate-spin" />}
      </div>

      {hook.isLoading ? (
        <SkeletonList />
      ) : hook.isError ? (
        <p className="text-center text-muted py-16 text-sm">
          Failed to load reports.
        </p>
      ) : hook.reports.length === 0 ? (
        <div className="text-center py-16">
          <SearchX className="w-10 h-10 text-muted/30 mx-auto mb-3" />
          <p className="text-muted text-sm font-medium">No found reports</p>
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
              onClick={(id) => navigate(`/admin/lost-found/found/${id}`)}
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
              onClick={(id) => navigate(`/admin/lost-found/found/${id}`)}
            />
          ))}
        </div>
      )}

      <Pagination pagination={hook.pagination} onPage={hook.handlePage} />
    </div>
  );
}

/* ── Main export ─────────────────────────────────────────────────────────── */
export default function AdminLostFoundPage() {
  const [activeTab, setActiveTab] = useState("lost");

  return (
    <div className="space-y-4 pb-8">
      <div>
        <h1 className="text-xl font-heading font-bold text-theme">
          Lost &amp; Found
        </h1>
        <p className="text-xs text-muted mt-0.5">
          Manage lost and found reports, verify claims, and resolve cases.
        </p>
      </div>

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

      {activeTab === "lost" && <AdminLostTab />}
      {activeTab === "found" && <AdminFoundTab />}
    </div>
  );
}
