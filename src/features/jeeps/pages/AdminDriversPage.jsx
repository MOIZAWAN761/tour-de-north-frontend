// src/features/jeeps/pages/AdminDriversPage.jsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import {
  Plus,
  Search,
  Loader2,
  User,
  Phone,
  Car,
  ToggleLeft,
  ToggleRight,
  CreditCard,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { usePermissions } from "@/hooks/usePermissions";
import DriverFormSheet from "../components/admin/DriverFormSheet";
import { useAdminDrivers } from "../hooks/useAdminDrivers";

function DriverListItem({ driver, onClick }) {
  return (
    <div
      onClick={() => onClick(driver.id)}
      className={cn(
        "flex items-center gap-3 p-3 bg-card border border-[var(--border)] rounded-xl",
        "cursor-pointer hover:border-[var(--primary)]/50 transition-all",
        !driver.isActive && "opacity-60",
      )}
    >
      <div className="w-10 h-10 rounded-full bg-[var(--primary)]/10 flex items-center justify-center shrink-0">
        <User className="w-5 h-5 text-[var(--primary)]" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <p className="text-sm font-semibold text-theme truncate">
            {driver.fullName}
          </p>
          <span
            className={cn(
              "px-1.5 py-0.5 rounded text-[10px] font-semibold",
              driver.isActive
                ? "bg-emerald-100 text-emerald-700"
                : "bg-gray-100 text-gray-500",
            )}
          >
            {driver.isActive ? "Active" : "Inactive"}
          </span>
        </div>
        <div className="flex items-center gap-3 mt-0.5 flex-wrap">
          <span className="flex items-center gap-1 text-xs text-muted">
            <Phone className="w-3 h-3" />
            {driver.phone}
          </span>
          {driver.cnic && (
            <span className="flex items-center gap-1 text-xs text-muted font-mono">
              <CreditCard className="w-3 h-3" />
              {driver.cnic}
            </span>
          )}
        </div>
      </div>
      <div className="flex items-center gap-1 shrink-0 text-muted text-xs">
        <Car className="w-3.5 h-3.5" />
        {driver.jeepCount ?? 0} jeep{(driver.jeepCount ?? 0) !== 1 ? "s" : ""}
      </div>
    </div>
  );
}

function SkeletonList({ count = 6 }) {
  return (
    <div className="space-y-2">
      {Array.from({ length: count }).map((_, i) => (
        <Skeleton key={i} className="h-16 w-full rounded-xl" />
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

export default function AdminDriversPage() {
  const navigate = useNavigate();
  const { canCreate } = usePermissions();
  const [showAddSheet, setShowAddSheet] = useState(false);

  const {
    drivers,
    pagination,
    filters,
    isLoading,
    isFetching,
    isError,
    isCreating,
    handleSearch,
    handlePage,
    handleCreate,
  } = useAdminDrivers();

  const handleAddSubmit = async (body) => {
    try {
      await handleCreate(body);
      setShowAddSheet(false);
    } catch (err) {
      toast.error(err?.data?.message || "Failed to create driver");
    }
  };

  return (
    <div className="space-y-4 pb-8">
      {/* ── Header ── */}
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-xl font-heading font-bold text-theme">Drivers</h1>
        {canCreate && (
          <Button
            size="sm"
            onClick={() => setShowAddSheet(true)}
            className="h-8 gap-1.5 bg-[var(--primary)] hover:bg-[var(--primary)]/90 text-white text-xs"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Driver
          </Button>
        )}
      </div>

      {/* ── Search ── */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted pointer-events-none" />
        <Input
          value={filters.search}
          onChange={(e) => handleSearch(e.target.value)}
          placeholder="Search by name, CNIC, phone…"
          className="pl-9 h-9 text-sm bg-card border-[var(--border)] text-theme placeholder:text-muted focus:border-[var(--primary)]"
        />
      </div>

      {/* ── Count ── */}
      <div className="flex items-center gap-2">
        <p className="text-xs text-muted">
          {pagination.total} driver{pagination.total !== 1 ? "s" : ""}
        </p>
        {isFetching && !isLoading && (
          <Loader2 className="w-3 h-3 text-muted animate-spin" />
        )}
      </div>

      {/* ── List ── */}
      {isLoading ? (
        <SkeletonList />
      ) : isError ? (
        <p className="text-center text-muted py-16 text-sm">
          Failed to load drivers.
        </p>
      ) : drivers.length === 0 ? (
        <p className="text-center text-muted py-16 text-sm">
          No drivers found.
        </p>
      ) : (
        <div
          className={cn(
            "space-y-2 transition-opacity duration-200",
            isFetching && !isLoading
              ? "opacity-50 pointer-events-none"
              : "opacity-100",
          )}
        >
          {drivers.map((driver) => (
            <DriverListItem
              key={driver.id}
              driver={driver}
              onClick={(id) => navigate(`/admin/jeep-drivers/${id}`)}
            />
          ))}
        </div>
      )}

      <Pagination pagination={pagination} onPage={handlePage} />

      <DriverFormSheet
        open={showAddSheet}
        onOpenChange={setShowAddSheet}
        onSubmit={handleAddSubmit}
        isLoading={isCreating}
      />
    </div>
  );
}
