// src/features/places/components/PlaceCard.jsx
import { MapPin, Eye, Star, Heart, ImageIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import SafetyBadge from "@/components/shared/SafetyBadge";

// ── Shared thumbnail ─────────────────────────────────────────────────────────
function PlaceThumbnail({ src, alt, className }) {
  return (
    <div
      className={cn("relative overflow-hidden bg-[var(--border)]", className)}
    >
      {src ? (
        <img
          src={src}
          alt={alt}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          loading="lazy"
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center">
          <ImageIcon className="w-8 h-8 text-muted/40" />
        </div>
      )}
    </div>
  );
}

// ── Grid card ────────────────────────────────────────────────────────────────
export default function PlaceCard({
  place,
  onClick,
  onSave,
  onUnsave,
  showSave = false,
}) {
  const handleSaveClick = (e) => {
    e.stopPropagation();
    if (place.isSaved) onUnsave?.(place.id);
    else onSave?.(place.id);
  };

  return (
    <div
      onClick={() => onClick?.(place.id)}
      className={cn(
        "group relative bg-card border border-[var(--border)] rounded-xl overflow-hidden",
        "cursor-pointer transition-all duration-200",
        "hover:shadow-md hover:border-[var(--primary)]/50 hover:-translate-y-0.5",
        !place.isActive && "opacity-60",
      )}
    >
      {/* Image */}
      <div className="relative h-40">
        <PlaceThumbnail
          src={place.mainImage}
          alt={place.name}
          className="h-full w-full"
        />

        {/* Top-left: safety */}
        <div className="absolute top-2 left-2">
          <SafetyBadge status={place.safety?.status} variant="badge" />
        </div>

        {/* Top-right: inactive badge or save heart */}
        <div className="absolute top-2 right-2 flex items-center gap-1">
          {place.isActive === false && (
            <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-black/60 text-white">
              Inactive
            </span>
          )}
          {showSave && (
            <button
              onClick={handleSaveClick}
              className={cn(
                "w-7 h-7 rounded-full flex items-center justify-center transition-all shadow-sm",
                place.isSaved
                  ? "bg-red-500 text-white"
                  : "bg-white/90 text-muted hover:text-red-500",
              )}
            >
              <Heart
                className={cn("w-3.5 h-3.5", place.isSaved && "fill-current")}
              />
            </button>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="p-2.5">
        <p className="font-semibold text-theme text-sm leading-snug line-clamp-1 group-hover:text-[var(--primary)] transition-colors">
          {place.name}
        </p>

        <div className="flex items-center gap-1 mt-0.5">
          <MapPin className="w-3 h-3 text-muted flex-shrink-0" />
          <span className="text-xs text-muted truncate">{place.region}</span>
          {place.type && (
            <span className="text-xs text-muted/60 truncate">
              · {place.type}
            </span>
          )}
        </div>

        {/* Stats */}
        {(place.stats?.viewCount > 0 || place.stats?.averageRating > 0) && (
          <div className="flex items-center gap-3 mt-1.5 pt-1.5 border-t border-[var(--border)]">
            {place.stats?.viewCount > 0 && (
              <span className="flex items-center gap-0.5 text-[11px] text-muted">
                <Eye className="w-3 h-3" />
                {place.stats.viewCount >= 1000
                  ? `${(place.stats.viewCount / 1000).toFixed(1)}k`
                  : place.stats.viewCount}
              </span>
            )}
            {place.stats?.averageRating > 0 && (
              <span className="flex items-center gap-0.5 text-[11px] text-muted">
                <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                {place.stats.averageRating.toFixed(1)}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// ── List item (for mobile / list view) ──────────────────────────────────────
export function PlaceListItem({
  place,
  onClick,
  onSave,
  onUnsave,
  showSave = false,
}) {
  const handleSaveClick = (e) => {
    e.stopPropagation();
    if (place.isSaved) onUnsave?.(place.id);
    else onSave?.(place.id);
  };

  return (
    <div
      onClick={() => onClick?.(place.id)}
      className={cn(
        "flex items-center gap-3 p-3 bg-card border border-[var(--border)] rounded-xl",
        "cursor-pointer hover:border-[var(--primary)]/50 transition-all",
        !place.isActive && "opacity-60",
      )}
    >
      {/* Thumbnail */}
      <div className="w-14 h-14 rounded-lg flex-shrink-0 overflow-hidden bg-[var(--border)]">
        <PlaceThumbnail
          src={place.mainImage}
          alt={place.name}
          className="w-full h-full"
        />
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5">
          <p className="font-semibold text-sm text-theme truncate">
            {place.name}
          </p>
          {place.isActive === false && (
            <span className="px-1 py-0.5 rounded text-[10px] font-semibold bg-muted/30 text-muted shrink-0">
              Inactive
            </span>
          )}
        </div>
        <div className="flex items-center gap-1.5 mt-0.5">
          <MapPin className="w-3 h-3 text-muted flex-shrink-0" />
          <span className="text-xs text-muted">{place.region}</span>
          {place.type && (
            <span className="text-xs text-muted/60">· {place.type}</span>
          )}
        </div>
        <div className="flex items-center gap-2 mt-1">
          <SafetyBadge status={place.safety?.status} variant="dot" />
          {place.stats?.viewCount > 0 && (
            <span className="flex items-center gap-0.5 text-xs text-muted">
              <Eye className="w-3 h-3" />
              {place.stats.viewCount.toLocaleString()}
            </span>
          )}
        </div>
      </div>

      {/* Save */}
      {showSave && (
        <button
          onClick={handleSaveClick}
          className={cn(
            "w-8 h-8 rounded-full flex items-center justify-center transition-all shrink-0",
            place.isSaved ? "text-red-500" : "text-muted hover:text-red-500",
          )}
        >
          <Heart className={cn("w-4 h-4", place.isSaved && "fill-current")} />
        </button>
      )}
    </div>
  );
}
