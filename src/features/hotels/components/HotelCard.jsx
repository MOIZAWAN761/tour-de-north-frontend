// src/features/hotels/components/HotelCard.jsx
import { MapPin, Eye, Star, Heart, ImageIcon, Phone } from "lucide-react";
import { cn } from "@/lib/utils";

const MONTH_SHORT = [
  "",
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

function HotelThumbnail({ src, alt, className }) {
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

function SeasonBadge({ isAllSeason, openFrom, openTo }) {
  if (isAllSeason) {
    return (
      <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/90 text-white">
        All Season
      </span>
    );
  }
  if (openFrom && openTo) {
    return (
      <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-sky-500/90 text-white">
        {MONTH_SHORT[openFrom]}–{MONTH_SHORT[openTo]}
      </span>
    );
  }
  return null;
}

// ── Grid card ─────────────────────────────────────────────────────────────────
export default function HotelCard({
  hotel,
  onClick,
  onSave,
  onUnsave,
  showSave = false,
}) {
  const handleSaveClick = (e) => {
    e.stopPropagation();
    if (hotel.isSaved) onUnsave?.(hotel.id);
    else onSave?.(hotel.id);
  };

  return (
    <div
      onClick={() => onClick?.(hotel.id)}
      className={cn(
        "group relative bg-card border border-[var(--border)] rounded-xl overflow-hidden",
        "cursor-pointer transition-all duration-200",
        "hover:shadow-md hover:border-[var(--primary)]/50 hover:-translate-y-0.5",
        !hotel.isActive && "opacity-60",
      )}
    >
      {/* Image */}
      <div className="relative h-40">
        <HotelThumbnail
          src={hotel.mainImage}
          alt={hotel.name}
          className="h-full w-full"
        />

        {/* Top-left: season badge */}
        <div className="absolute top-2 left-2">
          <SeasonBadge
            isAllSeason={hotel.seasonal?.isAllSeason}
            openFrom={hotel.seasonal?.openFrom}
            openTo={hotel.seasonal?.openTo}
          />
        </div>

        {/* Top-right: inactive badge + save */}
        <div className="absolute top-2 right-2 flex items-center gap-1">
          {hotel.isActive === false && (
            <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-black/60 text-white">
              Inactive
            </span>
          )}
          {showSave && (
            <button
              onClick={handleSaveClick}
              className={cn(
                "w-7 h-7 rounded-full flex items-center justify-center transition-all shadow-sm",
                hotel.isSaved
                  ? "bg-red-500 text-white"
                  : "bg-white/90 text-muted hover:text-red-500",
              )}
            >
              <Heart
                className={cn("w-3.5 h-3.5", hotel.isSaved && "fill-current")}
              />
            </button>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="p-2.5">
        <p className="font-semibold text-theme text-sm leading-snug line-clamp-1 group-hover:text-[var(--primary)] transition-colors">
          {hotel.name}
        </p>

        <div className="flex items-center gap-1 mt-0.5">
          <MapPin className="w-3 h-3 text-muted flex-shrink-0" />
          <span className="text-xs text-muted truncate">{hotel.region}</span>
        </div>

        {/* Amenities (first 2) */}
        {hotel.amenities?.length > 0 && (
          <div className="flex items-center gap-1 mt-1 flex-wrap">
            {hotel.amenities.slice(0, 2).map((a, i) => (
              <span
                key={i}
                className="px-1.5 py-0.5 rounded bg-[var(--border)] text-[10px] text-muted"
              >
                {a.name ?? a}
              </span>
            ))}
            {hotel.amenities.length > 2 && (
              <span className="text-[10px] text-muted">
                +{hotel.amenities.length - 2}
              </span>
            )}
          </div>
        )}

        {/* Stats */}
        {(hotel.stats?.viewCount > 0 || hotel.stats?.averageRating > 0) && (
          <div className="flex items-center gap-3 mt-1.5 pt-1.5 border-t border-[var(--border)]">
            {hotel.stats?.viewCount > 0 && (
              <span className="flex items-center gap-0.5 text-[11px] text-muted">
                <Eye className="w-3 h-3" />
                {hotel.stats.viewCount >= 1000
                  ? `${(hotel.stats.viewCount / 1000).toFixed(1)}k`
                  : hotel.stats.viewCount}
              </span>
            )}
            {hotel.stats?.averageRating > 0 && (
              <span className="flex items-center gap-0.5 text-[11px] text-muted">
                <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                {hotel.stats.averageRating.toFixed(1)}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// ── List item ─────────────────────────────────────────────────────────────────
export function HotelListItem({
  hotel,
  onClick,
  onSave,
  onUnsave,
  showSave = false,
}) {
  const handleSaveClick = (e) => {
    e.stopPropagation();
    if (hotel.isSaved) onUnsave?.(hotel.id);
    else onSave?.(hotel.id);
  };

  return (
    <div
      onClick={() => onClick?.(hotel.id)}
      className={cn(
        "flex items-center gap-3 p-3 bg-card border border-[var(--border)] rounded-xl",
        "cursor-pointer hover:border-[var(--primary)]/50 transition-all",
        !hotel.isActive && "opacity-60",
      )}
    >
      <div className="w-14 h-14 rounded-lg flex-shrink-0 overflow-hidden bg-[var(--border)]">
        <HotelThumbnail
          src={hotel.mainImage}
          alt={hotel.name}
          className="w-full h-full"
        />
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5">
          <p className="font-semibold text-sm text-theme truncate">
            {hotel.name}
          </p>
          {hotel.isActive === false && (
            <span className="px-1 py-0.5 rounded text-[10px] font-semibold bg-muted/30 text-muted shrink-0">
              Inactive
            </span>
          )}
        </div>
        <div className="flex items-center gap-1.5 mt-0.5">
          <MapPin className="w-3 h-3 text-muted flex-shrink-0" />
          <span className="text-xs text-muted">{hotel.region}</span>
          {hotel.address && (
            <span className="text-xs text-muted/60 truncate">
              · {hotel.address}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2 mt-1 flex-wrap">
          <SeasonBadge
            isAllSeason={hotel.seasonal?.isAllSeason}
            openFrom={hotel.seasonal?.openFrom}
            openTo={hotel.seasonal?.openTo}
          />
          {hotel.stats?.averageRating > 0 && (
            <span className="flex items-center gap-0.5 text-xs text-muted">
              <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
              {hotel.stats.averageRating.toFixed(1)}
            </span>
          )}
          {hotel.contact?.phone && (
            <span className="flex items-center gap-0.5 text-xs text-muted">
              <Phone className="w-3 h-3" />
              {hotel.contact.phone}
            </span>
          )}
        </div>
      </div>

      {showSave && (
        <button
          onClick={handleSaveClick}
          className={cn(
            "w-8 h-8 rounded-full flex items-center justify-center transition-all shrink-0",
            hotel.isSaved ? "text-red-500" : "text-muted hover:text-red-500",
          )}
        >
          <Heart className={cn("w-4 h-4", hotel.isSaved && "fill-current")} />
        </button>
      )}
    </div>
  );
}
