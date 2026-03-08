// src/features/jeeps/pages/AdminJeepAuditPage.jsx
// URL: /admin/jeeps/:jeepId/audit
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
  Car,
  Loader2,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  useGetAdminJeepByIdQuery,
  useGetJeepAuditHistoryQuery,
} from "@/store/api/jeepsApi";

const ACTION_CFG = {
  JEEP_CREATED: {
    Icon: PlusCircle,
    color: "text-emerald-600",
    bg: "bg-emerald-100",
    label: "Jeep Created",
  },
  JEEP_UPDATED: {
    Icon: PenSquare,
    color: "text-blue-600",
    bg: "bg-blue-100",
    label: "Jeep Updated",
  },
  JEEP_DELETED: {
    Icon: Trash2,
    color: "text-red-600",
    bg: "bg-red-100",
    label: "Jeep Deleted",
  },
  JEEP_AVAILABILITY_UPDATED: {
    Icon: ToggleLeft,
    color: "text-amber-600",
    bg: "bg-amber-100",
    label: "Availability Changed",
  },
  JEEP_ACTIVE_STATUS_UPDATED: {
    Icon: ToggleLeft,
    color: "text-sky-600",
    bg: "bg-sky-100",
    label: "Status Changed",
  },
  JEEP_IMAGE_UPDATED: {
    Icon: Car,
    color: "text-purple-600",
    bg: "bg-purple-100",
    label: "Image Updated",
  },
  DRIVER_CREATED: {
    Icon: PlusCircle,
    color: "text-teal-600",
    bg: "bg-teal-100",
    label: "Driver Created",
  },
  DRIVER_ASSIGNED_TO_JEEP: {
    Icon: User,
    color: "text-indigo-600",
    bg: "bg-indigo-100",
    label: "Driver Assigned",
  },
};

function formatRelative(dateStr) {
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

function formatAbsolute(dateStr) {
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

function ChangesDetail({ changes }) {
  if (!changes || Object.keys(changes).length === 0) return null;
  return (
    <div className="mt-2 pl-1 space-y-1">
      {Object.entries(changes).map(([key, val]) => {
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

function LogEntry({ log, isLast }) {
  const cfg = ACTION_CFG[log.action] ?? {
    Icon: Clock,
    color: "text-gray-600",
    bg: "bg-gray-100",
    label: log.action,
  };
  const { Icon } = cfg;

  let changes = log.changes;
  if (typeof changes === "string") {
    try {
      changes = JSON.parse(changes);
    } catch {
      changes = {};
    }
  }

  return (
    <div className="flex gap-3">
      {/* Timeline dot & line */}
      <div className="flex flex-col items-center">
        <div
          className={cn(
            "w-8 h-8 rounded-full flex items-center justify-center shrink-0 z-10",
            cfg.bg,
          )}
        >
          <Icon className={cn("w-3.5 h-3.5", cfg.color)} />
        </div>
        {!isLast && <div className="w-0.5 bg-[var(--border)] flex-1 mt-1" />}
      </div>

      {/* Content */}
      <div className="flex-1 pb-6">
        <div className="flex items-start justify-between gap-2">
          <p className={cn("text-sm font-semibold", cfg.color)}>{cfg.label}</p>
          <span
            title={formatAbsolute(log.created_at)}
            className="text-[11px] text-muted shrink-0 cursor-help"
          >
            {formatRelative(log.created_at)}
          </span>
        </div>

        {/* Actor */}
        {log.user_name && (
          <div className="flex items-center gap-1 mt-0.5">
            <User className="w-3 h-3 text-muted" />
            <span className="text-xs text-muted">{log.user_name}</span>
            {log.user_role && (
              <span className="text-[10px] text-muted/60 capitalize">
                · {log.user_role}
              </span>
            )}
          </div>
        )}

        <ChangesDetail changes={changes} />

        {/* IP */}
        {log.ip_address && (
          <p className="text-[10px] font-mono text-muted/50 mt-1">
            {log.ip_address}
          </p>
        )}
      </div>
    </div>
  );
}

export default function AdminJeepAuditPage() {
  const { jeepId } = useParams();
  const navigate = useNavigate();

  const { data: jeepData } = useGetAdminJeepByIdQuery(jeepId);
  const jeep = jeepData?.data;

  const { data, isLoading, isError } = useGetJeepAuditHistoryQuery({
    jeepId,
    limit: 100,
  });
  const logs = data?.data ?? [];

  return (
    <div className="max-w-xl mx-auto pb-12">
      {/* ── Header ── */}
      <div className="flex items-center gap-3 mb-6">
        <button
          onClick={() => navigate(-1)}
          className="group flex items-center gap-1.5 text-xs text-muted hover:text-theme transition-colors mr-auto"
        >
          <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
          Back
        </button>
      </div>

      <div className="flex items-center gap-2 mb-1">
        <History className="w-5 h-5 text-[var(--primary)]" />
        <h1 className="text-xl font-heading font-bold text-theme">
          Audit History
        </h1>
      </div>
      {jeep && (
        <p className="text-xs text-muted mb-6">
          {jeep.name} · {jeep.region}
        </p>
      )}

      {/* ── Timeline ── */}
      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex gap-3">
              <Skeleton className="w-8 h-8 rounded-full shrink-0" />
              <div className="flex-1 space-y-1.5 pt-1">
                <Skeleton className="h-3.5 w-1/3" />
                <Skeleton className="h-3 w-1/2" />
              </div>
            </div>
          ))}
        </div>
      ) : isError ? (
        <p className="text-center text-muted py-12 text-sm">
          Failed to load audit history.
        </p>
      ) : logs.length === 0 ? (
        <div className="text-center py-16">
          <History className="w-10 h-10 text-muted/30 mx-auto mb-2" />
          <p className="text-sm text-muted">No audit history yet.</p>
        </div>
      ) : (
        <div>
          {logs.map((log, idx) => (
            <LogEntry key={log.id} log={log} isLast={idx === logs.length - 1} />
          ))}
        </div>
      )}
    </div>
  );
}
