// src/features/jeeps/components/JeepCard.jsx
import {
  MapPin,
  Eye,
  Star,
  Heart,
  ImageIcon,
  Phone,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";

function JeepThumbnail({ src, alt, className }) {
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

function AvailabilityBadge({ isAvailable, isActive }) {
  if (!isActive) {
    return (
      <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-black/60 text-white">
        Inactive
      </span>
    );
  }
  if (!isAvailable) {
    return (
      <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-amber-500/90 text-white">
        Booked
      </span>
    );
  }
  return (
    <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/90 text-white">
      Available
    </span>
  );
}

// ── Grid card ─────────────────────────────────────────────────────────────────
export default function JeepCard({
  jeep,
  onClick,
  onSave,
  onUnsave,
  showSave = false,
}) {
  const handleSaveClick = (e) => {
    e.stopPropagation();
    if (jeep.isSaved) onUnsave?.(jeep.id);
    else onSave?.(jeep.id);
  };

  const isActive = jeep.availability?.isActive ?? jeep.isActive ?? true;
  const isAvailable =
    jeep.availability?.isAvailable ?? jeep.isAvailable ?? true;

  return (
    <div
      onClick={() => onClick?.(jeep.id)}
      className={cn(
        "group relative bg-card border border-[var(--border)] rounded-xl overflow-hidden",
        "cursor-pointer transition-all duration-200",
        "hover:shadow-md hover:border-[var(--primary)]/50 hover:-translate-y-0.5",
        !isActive && "opacity-60",
      )}
    >
      {/* Image */}
      <div className="relative h-40">
        <JeepThumbnail
          src={jeep.mainImage}
          alt={jeep.name}
          className="h-full w-full"
        />

        {/* Top-left: availability badge */}
        <div className="absolute top-2 left-2">
          <AvailabilityBadge isAvailable={isAvailable} isActive={isActive} />
        </div>

        {/* Top-right: save button */}
        {showSave && (
          <button
            onClick={handleSaveClick}
            className={cn(
              "absolute top-2 right-2 w-7 h-7 rounded-full flex items-center justify-center",
              "transition-all shadow-sm",
              jeep.isSaved
                ? "bg-red-500 text-white"
                : "bg-white/90 text-muted hover:text-red-500",
            )}
          >
            <Heart
              className={cn("w-3.5 h-3.5", jeep.isSaved && "fill-current")}
            />
          </button>
        )}
      </div>

      {/* Content */}
      <div className="p-2.5">
        <p className="font-semibold text-theme text-sm leading-snug line-clamp-1 group-hover:text-[var(--primary)] transition-colors">
          {jeep.name}
        </p>

        {/* Region + jeep number */}
        <div className="flex items-center gap-1 mt-0.5">
          <MapPin className="w-3 h-3 text-muted flex-shrink-0" />
          <span className="text-xs text-muted truncate">{jeep.region}</span>
          {jeep.vehicle?.jeepNumber && (
            <span className="text-[10px] text-muted/60 font-mono truncate ml-auto">
              {jeep.vehicle.jeepNumber}
            </span>
          )}
        </div>

        {/* Driver name */}
        {jeep.driver?.name && (
          <div className="flex items-center gap-1 mt-0.5">
            <Phone className="w-3 h-3 text-muted flex-shrink-0" />
            <span className="text-xs text-muted truncate">
              {jeep.driver.name}
            </span>
          </div>
        )}

        {/* Capacity + stats */}
        <div className="flex items-center gap-3 mt-1.5 pt-1.5 border-t border-[var(--border)]">
          <span className="flex items-center gap-0.5 text-[11px] text-muted">
            <Users className="w-3 h-3" />
            {jeep.vehicle?.capacity ?? jeep.capacity} seats
          </span>
          {jeep.stats?.viewCount > 0 && (
            <span className="flex items-center gap-0.5 text-[11px] text-muted">
              <Eye className="w-3 h-3" />
              {jeep.stats.viewCount >= 1000
                ? `${(jeep.stats.viewCount / 1000).toFixed(1)}k`
                : jeep.stats.viewCount}
            </span>
          )}
          {jeep.stats?.averageRating > 0 && (
            <span className="flex items-center gap-0.5 text-[11px] text-muted ml-auto">
              <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
              {jeep.stats.averageRating.toFixed(1)}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

// ── List item ─────────────────────────────────────────────────────────────────
export function JeepListItem({
  jeep,
  onClick,
  onSave,
  onUnsave,
  showSave = false,
}) {
  const handleSaveClick = (e) => {
    e.stopPropagation();
    if (jeep.isSaved) onUnsave?.(jeep.id);
    else onSave?.(jeep.id);
  };

  const isActive = jeep.availability?.isActive ?? jeep.isActive ?? true;
  const isAvailable =
    jeep.availability?.isAvailable ?? jeep.isAvailable ?? true;

  return (
    <div
      onClick={() => onClick?.(jeep.id)}
      className={cn(
        "flex items-center gap-3 p-3 bg-card border border-[var(--border)] rounded-xl",
        "cursor-pointer hover:border-[var(--primary)]/50 transition-all",
        !isActive && "opacity-60",
      )}
    >
      <div className="w-14 h-14 rounded-lg flex-shrink-0 overflow-hidden bg-[var(--border)]">
        <JeepThumbnail
          src={jeep.mainImage}
          alt={jeep.name}
          className="w-full h-full"
        />
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5 flex-wrap">
          <p className="font-semibold text-sm text-theme truncate">
            {jeep.name}
          </p>
          <AvailabilityBadge isAvailable={isAvailable} isActive={isActive} />
        </div>
        <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
          <span className="flex items-center gap-1 text-xs text-muted">
            <MapPin className="w-3 h-3" />
            {jeep.region}
          </span>
          <span className="flex items-center gap-1 text-xs text-muted">
            <Users className="w-3 h-3" />
            {jeep.vehicle?.capacity ?? jeep.capacity} seats
          </span>
          {jeep.driver?.name && (
            <span className="text-xs text-muted truncate">
              · {jeep.driver.name}
            </span>
          )}
        </div>
        {jeep.vehicle?.vehicleType && (
          <span className="text-[10px] text-muted/60 font-medium">
            {jeep.vehicle.vehicleType}
          </span>
        )}
      </div>

      {showSave && (
        <button
          onClick={handleSaveClick}
          className={cn(
            "w-8 h-8 rounded-full flex items-center justify-center transition-all shrink-0",
            jeep.isSaved ? "text-red-500" : "text-muted hover:text-red-500",
          )}
        >
          <Heart className={cn("w-4 h-4", jeep.isSaved && "fill-current")} />
        </button>
      )}
    </div>
  );
}
