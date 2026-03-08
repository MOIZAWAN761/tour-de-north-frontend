// src/features/lostFound/components/ReportCard.jsx
// Shared card for both Lost and Found list items.
// type="lost" | type="found"
import { MapPin, Calendar, Users, ImageIcon, Tag } from "lucide-react";
import { cn } from "@/lib/utils";
import { getCategoryIcon, getStatusColor } from "../config/lostFoundConfig";

function formatDate(dateStr) {
  if (!dateStr) return "—";
  return new Date(dateStr).toLocaleDateString("en-PK", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

// ── List row (default) ────────────────────────────────────────────────────────
export function ReportListItem({
  report,
  type = "lost",
  onClick,
  isOwner = false,
}) {
  const location =
    type === "lost"
      ? report.location
      : (report.location?.found ?? report.location);

  const date = type === "lost" ? report.lostDate : report.foundDate;

  return (
    <div
      onClick={() => onClick?.(report.id)}
      className={cn(
        "flex items-start gap-3 p-3 bg-card border border-[var(--border)] rounded-xl",
        "cursor-pointer hover:border-[var(--primary)]/50 transition-all group",
      )}
    >
      {/* Thumbnail / category icon */}
      <div className="relative shrink-0">
        {report.item?.imageUrl ? (
          <img
            src={report.item.imageUrl}
            alt={report.item.name}
            className="w-16 h-16 rounded-lg object-cover"
          />
        ) : (
          <div className="w-16 h-16 rounded-lg bg-[var(--border)] flex items-center justify-center text-2xl">
            {getCategoryIcon(report.item?.category)}
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <p className="text-sm font-semibold text-theme group-hover:text-[var(--primary)] transition-colors truncate">
            {report.item?.name}
          </p>
          <span
            className={cn(
              "px-1.5 py-0.5 rounded text-[10px] font-semibold shrink-0",
              getStatusColor(report.status),
            )}
          >
            {report.status}
          </span>
        </div>

        <div className="flex items-center gap-1 mt-0.5">
          <Tag className="w-2.5 h-2.5 text-muted shrink-0" />
          <span className="text-[11px] text-muted">
            {report.item?.category}
          </span>
        </div>

        <div className="flex items-center gap-3 mt-1 flex-wrap">
          {location && (
            <span className="flex items-center gap-1 text-xs text-muted">
              <MapPin className="w-3 h-3 shrink-0" />
              <span className="truncate max-w-[120px]">{location}</span>
            </span>
          )}
          {date && (
            <span className="flex items-center gap-1 text-xs text-muted">
              <Calendar className="w-3 h-3 shrink-0" />
              {formatDate(date)}
            </span>
          )}
          {report.claimCount > 0 && (
            <span className="flex items-center gap-1 text-xs text-muted">
              <Users className="w-3 h-3 shrink-0" />
              {report.claimCount} claim{report.claimCount !== 1 ? "s" : ""}
            </span>
          )}
        </div>

        {/* Found item current location */}
        {type === "found" && report.location?.current && (
          <p className="text-[11px] text-muted mt-0.5">
            Now at: {report.location.current}
          </p>
        )}

        {/* Owner badge */}
        {isOwner && (
          <span className="inline-block mt-1 px-1.5 py-0.5 rounded bg-[var(--primary)]/10 text-[var(--primary)] text-[10px] font-semibold">
            Your report
          </span>
        )}
      </div>
    </div>
  );
}

// ── Grid card ─────────────────────────────────────────────────────────────────
export default function ReportCard({
  report,
  type = "lost",
  onClick,
  isOwner = false,
}) {
  const location =
    type === "lost"
      ? report.location
      : (report.location?.found ?? report.location);

  const date = type === "lost" ? report.lostDate : report.foundDate;

  return (
    <div
      onClick={() => onClick?.(report.id)}
      className={cn(
        "bg-card border border-[var(--border)] rounded-xl overflow-hidden",
        "cursor-pointer hover:border-[var(--primary)]/50 transition-all group flex flex-col",
      )}
    >
      {/* Image */}
      <div className="relative h-36 bg-[var(--border)] shrink-0">
        {report.item?.imageUrl ? (
          <img
            src={report.item.imageUrl}
            alt={report.item.name}
            className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-4xl">
            {getCategoryIcon(report.item?.category)}
          </div>
        )}
        {/* Status badge */}
        <span
          className={cn(
            "absolute top-2 left-2 px-1.5 py-0.5 rounded text-[10px] font-semibold",
            getStatusColor(report.status),
          )}
        >
          {report.status}
        </span>
        {/* Category pill */}
        <span className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-black/50 text-white text-[10px]">
          {report.item?.category}
        </span>
      </div>

      {/* Info */}
      <div className="p-2.5 flex-1 flex flex-col gap-0.5">
        <p className="text-sm font-semibold text-theme truncate group-hover:text-[var(--primary)] transition-colors">
          {report.item?.name}
        </p>

        {location && (
          <span className="flex items-center gap-1 text-xs text-muted">
            <MapPin className="w-3 h-3 shrink-0" />
            <span className="truncate">{location}</span>
          </span>
        )}

        <div className="flex items-center justify-between mt-auto pt-1">
          {date && (
            <span className="text-[11px] text-muted">{formatDate(date)}</span>
          )}
          {report.claimCount > 0 && (
            <span className="flex items-center gap-0.5 text-[11px] text-muted">
              <Users className="w-3 h-3" />
              {report.claimCount}
            </span>
          )}
        </div>

        {isOwner && (
          <span className="mt-1 px-1.5 py-0.5 rounded bg-[var(--primary)]/10 text-[var(--primary)] text-[10px] font-semibold w-fit">
            Your report
          </span>
        )}
      </div>
    </div>
  );
}
