// src/features/places/components/admin/AuditLogPanel.jsx
import { Clock, User, Activity, Loader2 } from "lucide-react";
import { useGetPlaceAuditHistoryQuery } from "@/store/api/placesApi";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

const ACTION_CONFIG = {
  PLACE_CREATED: {
    label: "Place Created",
    color: "text-green-600 bg-green-50",
  },
  PLACE_UPDATED: { label: "Place Updated", color: "text-blue-600 bg-blue-50" },
  PLACE_DELETED: { label: "Place Deleted", color: "text-red-600 bg-red-50" },
  SAFETY_STATUS_UPDATED: {
    label: "Safety Updated",
    color: "text-amber-600 bg-amber-50",
  },
  ACTIVE_STATUS_UPDATED: {
    label: "Status Changed",
    color: "text-purple-600 bg-purple-50",
  },
  IMAGE_ADDED: { label: "Image Added", color: "text-teal-600 bg-teal-50" },
  IMAGE_DELETED: {
    label: "Image Deleted",
    color: "text-orange-600 bg-orange-50",
  },
};

function formatTime(dateStr) {
  const d = new Date(dateStr);
  const now = new Date();
  const diff = now - d;
  if (diff < 60000) return "just now";
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function AuditLogPanel({ placeId }) {
  const { data, isLoading, isError } = useGetPlaceAuditHistoryQuery(
    { placeId, limit: 50 },
    { skip: !placeId },
  );

  const logs = data?.data ?? [];

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="flex gap-3">
            <Skeleton className="w-8 h-8 rounded-full" />
            <div className="flex-1 space-y-1">
              <Skeleton className="h-4 w-1/3" />
              <Skeleton className="h-3 w-2/3" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <p className="text-sm text-muted text-center py-4">
        Failed to load audit history
      </p>
    );
  }

  if (logs.length === 0) {
    return (
      <p className="text-sm text-muted text-center py-4">
        No audit history yet
      </p>
    );
  }

  return (
    <div className="space-y-0">
      {logs.map((log, i) => {
        const config = ACTION_CONFIG[log.action] || {
          label: log.action,
          color: "text-gray-600 bg-gray-50",
        };
        return (
          <div key={log.id} className="flex gap-3 relative pb-4">
            {/* Timeline line */}
            {i < logs.length - 1 && (
              <div className="absolute left-4 top-8 bottom-0 w-px bg-[var(--border)]" />
            )}

            {/* Icon */}
            <div
              className={cn(
                "w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 z-10",
                config.color,
              )}
            >
              <Activity className="w-3.5 h-3.5" />
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0 pt-0.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-medium text-theme">
                    {config.label}
                  </p>
                  {log.user_name && (
                    <p className="text-xs text-muted flex items-center gap-1 mt-0.5">
                      <User className="w-3 h-3" />
                      {log.user_name}
                      {log.user_role && (
                        <span className="capitalize">({log.user_role})</span>
                      )}
                    </p>
                  )}
                </div>
                <span className="text-xs text-muted whitespace-nowrap flex items-center gap-0.5">
                  <Clock className="w-3 h-3" />
                  {formatTime(log.created_at)}
                </span>
              </div>

              {/* Changes */}
              {log.changes && (
                <div className="mt-1 text-xs text-muted bg-[var(--border)] rounded-lg p-2 font-mono leading-relaxed">
                  {log.action === "SAFETY_STATUS_UPDATED" && (
                    <span>
                      {log.changes.oldStatus} →{" "}
                      <span className="font-semibold text-theme">
                        {log.changes.newStatus}
                      </span>
                      {log.changes.message && ` · "${log.changes.message}"`}
                    </span>
                  )}
                  {log.action === "ACTIVE_STATUS_UPDATED" && (
                    <span>
                      is_active →{" "}
                      <span className="font-semibold text-theme">
                        {String(log.changes.newValue)}
                      </span>
                    </span>
                  )}
                  {log.action === "PLACE_UPDATED" && (
                    <span>
                      Updated fields:{" "}
                      {Object.keys(log.changes || {}).join(", ")}
                    </span>
                  )}
                  {![
                    "SAFETY_STATUS_UPDATED",
                    "ACTIVE_STATUS_UPDATED",
                    "PLACE_UPDATED",
                  ].includes(log.action) && (
                    <span>{JSON.stringify(log.changes)}</span>
                  )}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
