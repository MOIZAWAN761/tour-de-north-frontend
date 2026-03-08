import { useGetPlacesCountQuery } from "@/store/api/dashboardApi";
import { baseApi } from "@/store/api/baseApi";
import { toast } from "sonner";
import Skeleton from "@/components/shared/Skeleton";
import SafetyBadge from "@/components/shared/SafetyBadge";
import { usePermissions } from "@/hooks/usePermissions";
import {
  FadeIn,
  StaggerContainer,
  StaggerItem,
} from "@/styles/animations/PageTransition";
import { cn } from "@/lib/utils";
import { ShieldCheck, ShieldAlert, ShieldX, ExternalLink } from "lucide-react";
import { useNavigate } from "react-router-dom";

/**
 * RegionSafetyMap
 *
 * Shows safety summary for the 3 main regions (Kaghan, Naran, Shogran).
 *
 * REAL approach: fetches top places per region using
 * GET /api/police/place?region=Kaghan&limit=5
 * and shows what percentage/count are safe vs caution vs danger.
 *
 * Clicking "Manage" navigates to /admin/places?region=X where
 * safety statuses can be updated per-place.
 *
 * There is NO single-region safety toggle endpoint — safety is per-place
 * via PATCH /api/police/place/:placeId/safety-status
 */

const REGIONS = [
  { name: "Kaghan", emoji: "🏔️" },
  { name: "Naran", emoji: "🌊" },
  { name: "Shogran", emoji: "🌲" },
];

const STATUS_OPTIONS = [
  {
    value: "safe",
    icon: ShieldCheck,
    label: "Safe",
    classes:
      "text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-950/40",
  },
  {
    value: "caution",
    icon: ShieldAlert,
    label: "Caution",
    classes:
      "text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40",
  },
  {
    value: "danger",
    icon: ShieldX,
    label: "Danger",
    classes: "text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/40",
  },
];

const REGION_BG = {
  Kaghan: "from-blue-500/10 to-teal-500/10",
  Naran: "from-primary/10 to-blue-500/10",
  Shogran: "from-amber-500/10 to-primary/10",
};

// Inject a region-specific places query inline
const placesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getPlacesByRegion: builder.query({
      query: (region) =>
        `/police/place?region=${region}&limit=10&sortBy=name&order=asc`,
      providesTags: ["Places"],
    }),
  }),
  overrideExisting: false,
});
const { useGetPlacesByRegionQuery } = placesApi;

// Per-region card
function RegionCard({ region, emoji }) {
  const navigate = useNavigate();
  const { canCreate } = usePermissions(); // admin/superadmin can edit
  const { data, isLoading } = useGetPlacesByRegionQuery(region);

  const places = data?.data ?? [];
  const total = places.length;

  // Count safety statuses across places in this region
  const counts = places.reduce(
    (acc, p) => {
      const s = p.safetyStatus ?? "safe";
      acc[s] = (acc[s] ?? 0) + 1;
      return acc;
    },
    { safe: 0, caution: 0, danger: 0 },
  );

  // Overall region status = worst status that has any count
  const overallStatus =
    counts.danger > 0 ? "danger" : counts.caution > 0 ? "caution" : "safe";

  if (isLoading) {
    return <Skeleton variant="card" className="h-[140px] rounded-xl" />;
  }

  return (
    <div
      className={cn(
        "relative bg-card border border-border rounded-xl p-4 overflow-hidden",
        "transition-all duration-150 hover:shadow-sm",
      )}
    >
      {/* Gradient wash */}
      <div
        className={cn(
          "absolute inset-0 bg-gradient-to-br opacity-40 pointer-events-none",
          REGION_BG[region],
        )}
      />

      <div className="relative z-10">
        {/* Header */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <span className="text-lg">{emoji}</span>
            <p className="font-heading font-bold text-sm text-foreground">
              {region}
            </p>
          </div>
          <SafetyBadge status={overallStatus} variant="badge" />
        </div>

        {/* Status breakdown */}
        {total > 0 ? (
          <div className="flex gap-1.5 mb-3">
            {STATUS_OPTIONS.map((opt) => {
              const count = counts[opt.value] ?? 0;
              if (count === 0) return null;
              const Icon = opt.icon;
              return (
                <span
                  key={opt.value}
                  className={cn(
                    "flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold",
                    opt.classes,
                  )}
                >
                  <Icon className="h-3 w-3" />
                  {count} {opt.label}
                </span>
              );
            })}
          </div>
        ) : (
          <p className="text-[11px] text-muted-foreground mb-3">
            No places listed yet
          </p>
        )}

        {/* Manage link — navigates to places list filtered by region */}
        {canCreate && (
          <button
            onClick={() => navigate(`/admin/places?region=${region}`)}
            className="flex items-center gap-1 text-[11px] font-medium text-primary hover:underline"
          >
            <ExternalLink className="h-3 w-3" />
            Manage {region} places
          </button>
        )}
      </div>
    </div>
  );
}

// Main component
export default function RegionSafetyMap() {
  return (
    <FadeIn>
      <StaggerContainer
        className="grid grid-cols-1 sm:grid-cols-3 gap-3"
        staggerDelay={0.07}
      >
        {REGIONS.map((r) => (
          <StaggerItem key={r.name}>
            <RegionCard region={r.name} emoji={r.emoji} />
          </StaggerItem>
        ))}
      </StaggerContainer>
    </FadeIn>
  );
}
