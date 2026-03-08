import { useNavigate } from "react-router-dom";
import SafetyBadge from "@/components/shared/SafetyBadge";
import SaveButton from "@/components/shared/SaveButton";
import Skeleton from "@/components/shared/Skeleton";
import EmptyState from "@/components/shared/EmptyState";
import { usePermissions } from "@/hooks/usePermissions";
import { FadeIn } from "@/styles/animations/PageTransition";

/**
 * TrendingPlaces
 *
 * Horizontal scroll row of place tiles.
 * Each tile shows: emoji, name, region, safety badge, save button.
 *
 * Props:
 *   places     — array from useHomeData().trendingPlaces
 *   isLoading  — show skeleton tiles
 */

// Emoji fallback per place type until real images are added
const TYPE_EMOJI = {
  lake: "🏔️",
  forest: "🌲",
  waterfall: "💧",
  valley: "⛰️",
  meadow: "🌿",
  default: "📍",
};

export default function TrendingPlaces({ places = [], isLoading = false }) {
  const navigate = useNavigate();
  const { canSave } = usePermissions();

  if (isLoading) {
    return (
      <div className="flex gap-2.5 overflow-x-auto pb-1">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} variant="tile" className="shrink-0" />
        ))}
      </div>
    );
  }

  if (!places.length) {
    return (
      <EmptyState
        icon="📍"
        title="No places found"
        description="Try selecting a different region."
        size="sm"
      />
    );
  }

  return (
    <FadeIn>
      <div className="flex gap-2.5 overflow-x-auto pb-1 hide-scrollbar">
        {places.map((place) => {
          const emoji =
            TYPE_EMOJI[place.type?.toLowerCase()] ?? TYPE_EMOJI.default;

          return (
            <div
              key={place._id}
              className="relative shrink-0 w-[130px] rounded-xl bg-card border border-border overflow-hidden cursor-pointer group hover:-translate-y-0.5 hover:shadow-md transition-all duration-150"
              onClick={() => navigate(`/places/${place._id}`)}
            >
              {/* Image area */}
              <div className="h-[72px] bg-gradient-to-br from-primary/10 to-blue-500/10 flex items-center justify-center text-3xl relative">
                {emoji}
                {/* Gradient overlay */}
                <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/20" />
              </div>

              {/* Safety badge — top right */}
              <div className="absolute top-1.5 right-1.5">
                <SafetyBadge
                  status={place.safetyStatus ?? "safe"}
                  variant="badge"
                />
              </div>

              {/* Save button — top left */}
              {canSave && (
                <div
                  className="absolute top-1.5 left-1.5"
                  onClick={(e) => e.stopPropagation()}
                >
                  <SaveButton
                    isSaved={place.isSaved ?? false}
                    size="sm"
                    onSave={() => {
                      /* wired in Phase 4 */
                    }}
                    onUnsave={() => {
                      /* wired in Phase 4 */
                    }}
                  />
                </div>
              )}

              {/* Info */}
              <div className="p-2">
                <p className="font-heading font-bold text-[11.5px] text-foreground leading-tight truncate mb-1">
                  {place.name}
                </p>
                <div className="flex items-center gap-1">
                  <SafetyBadge
                    status={place.safetyStatus ?? "safe"}
                    variant="dot"
                  />
                  <span className="text-[10px] text-muted-foreground truncate">
                    {place.region} · {place.type ?? "Place"}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </FadeIn>
  );
}
