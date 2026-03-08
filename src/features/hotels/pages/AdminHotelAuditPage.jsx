// src/features/hotels/pages/AdminHotelAuditPage.jsx
// Opened when admin clicks "View Audit Logs" from AdminHotelDetailPage.
// URL: /admin/hotels/:hotelId/audit
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  History,
  User,
  Clock,
  PlusCircle,
  PenSquare,
  Trash2,
  ToggleLeft,
  Image,
  ImageOff,
  Loader2,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  useGetAdminHotelByIdQuery,
  useGetHotelAuditHistoryQuery,
} from "@/store/api/hotelsApi";

// ── Action → icon / color mapping ────────────────────────────────────────────
const ACTION_CFG = {
  HOTEL_CREATED: {
    Icon: PlusCircle,
    color: "text-emerald-600",
    bg: "bg-emerald-100",
    label: "Hotel Created",
  },
  HOTEL_UPDATED: {
    Icon: PenSquare,
    color: "text-blue-600",
    bg: "bg-blue-100",
    label: "Hotel Updated",
  },
  HOTEL_DELETED: {
    Icon: Trash2,
    color: "text-red-600",
    bg: "bg-red-100",
    label: "Hotel Deleted",
  },
  ACTIVE_STATUS_UPDATED: {
    Icon: ToggleLeft,
    color: "text-amber-600",
    bg: "bg-amber-100",
    label: "Status Changed",
  },
  IMAGE_ADDED: {
    Icon: Image,
    color: "text-purple-600",
    bg: "bg-purple-100",
    label: "Image Added",
  },
  IMAGE_DELETED: {
    Icon: ImageOff,
    color: "text-rose-600",
    bg: "bg-rose-100",
    label: "Image Deleted",
  },
};

function formatRelativeTime(dateStr) {
  if (!dateStr) return "—";
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;
  return new Date(dateStr).toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatAbsoluteTime(dateStr) {
  if (!dateStr) return "";
  return new Date(dateStr).toLocaleString("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

// ── Changes renderer ─────────────────────────────────────────────────────────
function ChangesDetail({ changes }) {
  if (!changes || Object.keys(changes).length === 0) return null;

  // Simple key-value change display
  const entries = Object.entries(changes).filter(
    ([key]) =>
      !["hotelName", "region"].includes(key) ||
      Object.keys(changes).length <= 2,
  );

  if (entries.length === 0) return null;

  return (
    <div className="mt-2 pl-1 space-y-1">
      {entries.map(([key, val]) => {
        // Handle { from, to } change objects
        if (val && typeof val === "object" && "from" in val && "to" in val) {
          return (
            <div key={key} className="text-[11px] text-muted">
              <span className="font-medium text-theme capitalize">
                {key.replace(/([A-Z])/g, " $1").trim()}:
              </span>{" "}
              <span className="line-through opacity-50">
                {String(val.from ?? "—")}
              </span>
              {" → "}
              <span className="text-theme font-medium">
                {String(val.to ?? "—")}
              </span>
            </div>
          );
        }
        // Simple values (create/delete logs)
        return (
          <div key={key} className="text-[11px] text-muted">
            <span className="font-medium text-theme capitalize">
              {key.replace(/([A-Z])/g, " $1").trim()}:
            </span>{" "}
            <span>{String(val ?? "—")}</span>
          </div>
        );
      })}
    </div>
  );
}

// ── Single log entry ──────────────────────────────────────────────────────────
function LogEntry({ log }) {
  const cfg = ACTION_CFG[log.action] ?? {
    Icon: History,
    color: "text-muted",
    bg: "bg-[var(--border)]",
    label: log.action,
  };
  const { Icon } = cfg;

  return (
    <div className="flex gap-3">
      {/* Timeline connector */}
      <div className="flex flex-col items-center">
        <div
          className={cn(
            "w-8 h-8 rounded-full flex items-center justify-center shrink-0",
            cfg.bg,
          )}
        >
          <Icon className={cn("w-3.5 h-3.5", cfg.color)} />
        </div>
        {/* Vertical line (not shown for last item via CSS) */}
        <div className="w-px flex-1 bg-[var(--border)] mt-1 min-h-[16px]" />
      </div>

      {/* Content */}
      <div className="flex-1 pb-5 min-w-0">
        <div className="flex items-start justify-between gap-2 flex-wrap">
          <p className="text-sm font-semibold text-theme">{cfg.label}</p>
          <time
            className="text-[11px] text-muted shrink-0"
            title={formatAbsoluteTime(log.created_at)}
          >
            {formatRelativeTime(log.created_at)}
          </time>
        </div>

        {/* Actor */}
        {log.user_name && (
          <div className="flex items-center gap-1.5 mt-0.5">
            <div className="w-4 h-4 rounded-full bg-[var(--primary)]/20 flex items-center justify-center">
              <User className="w-2.5 h-2.5 text-[var(--primary)]" />
            </div>
            <span className="text-xs text-muted">
              {log.user_name}
              {log.user_role && (
                <span className="ml-1 capitalize opacity-60">
                  · {log.user_role}
                </span>
              )}
            </span>
          </div>
        )}

        {/* Change details */}
        <ChangesDetail changes={log.changes} />

        {/* IP / agent */}
        {log.ip_address && (
          <p className="text-[10px] text-muted/50 mt-1 font-mono">
            {log.ip_address}
          </p>
        )}
      </div>
    </div>
  );
}

export default function AdminHotelAuditPage() {
  const { hotelId } = useParams();
  const navigate = useNavigate();

  const { data: hotelData } = useGetAdminHotelByIdQuery(hotelId);
  const hotel = hotelData?.data;

  const { data, isLoading, isError } = useGetHotelAuditHistoryQuery(
    { hotelId, limit: 100 },
    { skip: !hotelId },
  );

  const logs = data?.data ?? [];

  return (
    <div className="max-w-2xl mx-auto pb-10">
      {/* ── Back ── */}
      <button
        onClick={() => navigate(-1)}
        className="group flex items-center gap-1.5 text-xs text-muted hover:text-theme transition-colors mb-5"
      >
        <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
        Back to Hotel
      </button>

      {/* ── Header ── */}
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-[var(--primary)]/10 flex items-center justify-center shrink-0">
          <History className="w-5 h-5 text-[var(--primary)]" />
        </div>
        <div>
          <h1 className="text-lg font-heading font-bold text-theme">
            Audit Logs
          </h1>
          {hotel && <p className="text-xs text-muted">{hotel.name}</p>}
        </div>
      </div>

      {/* ── Loading ── */}
      {isLoading && (
        <div className="space-y-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex gap-3">
              <Skeleton className="w-8 h-8 rounded-full shrink-0" />
              <div className="flex-1 space-y-1.5 pt-1">
                <Skeleton className="h-3.5 w-1/3" />
                <Skeleton className="h-3 w-1/4" />
                <Skeleton className="h-3 w-1/2" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── Error ── */}
      {isError && !isLoading && (
        <div className="text-center py-10">
          <p className="text-muted text-sm">Failed to load audit history.</p>
          <Button
            variant="outline"
            size="sm"
            className="mt-3"
            onClick={() => navigate(-1)}
          >
            Go back
          </Button>
        </div>
      )}

      {/* ── Empty ── */}
      {!isLoading && !isError && logs.length === 0 && (
        <div className="flex flex-col items-center justify-center py-16 gap-3 border border-dashed border-[var(--border)] rounded-2xl">
          <History className="w-10 h-10 text-muted/20" />
          <p className="text-sm text-muted">No audit history yet</p>
        </div>
      )}

      {/* ── Timeline ── */}
      {!isLoading && !isError && logs.length > 0 && (
        <div>
          {/* Count */}
          <p className="text-xs text-muted mb-4 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5" />
            {logs.length} event{logs.length !== 1 ? "s" : ""} recorded
          </p>

          {/* Log entries */}
          <div>
            {logs.map((log, idx) => (
              <div
                key={log.id ?? idx}
                className={cn(
                  idx === logs.length - 1 &&
                    "[&>div:first-child>div:last-child]:hidden",
                )}
              >
                <LogEntry log={log} />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
