import Skeleton from "@/components/shared/Skeleton";
import {
  FadeIn,
  StaggerContainer,
  StaggerItem,
} from "@/styles/animations/PageTransition";
import { cn } from "@/lib/utils";

/**
 * StatsRow
 *
 * 4-card stat row at the top of admin dashboard.
 * Cards: Active SOS | Total Places | Hotels | Jeeps
 * Each card shows: icon, label, count, optional trend.
 *
 * Props:
 *   stats     — from useDashboardData().stats
 *   sosCount  — from useDashboardData().activeSosCount (live, polled)
 *   isLoading — show skeletons
 */

const STAT_CONFIG = [
  {
    key: "activeSos",
    label: "Active SOS",
    icon: "🆘",
    bg: "bg-red-50 dark:bg-red-950/40",
    color: "text-red-600 dark:text-red-400",
    border: "border-red-200 dark:border-red-800/50",
    pulse: true, // pulsing dot when count > 0
  },
  {
    key: "totalPlaces",
    label: "Total Places",
    icon: "📍",
    bg: "bg-blue-50 dark:bg-blue-950/40",
    color: "text-blue-600 dark:text-blue-400",
    border: "border-blue-200/60 dark:border-blue-800/30",
  },
  {
    key: "totalHotels",
    label: "Hotels",
    icon: "🏨",
    bg: "bg-primary/8",
    color: "text-primary",
    border: "border-primary/20",
  },
  {
    key: "totalJeeps",
    label: "Jeep Drivers",
    icon: "🚙",
    bg: "bg-amber-50 dark:bg-amber-950/40",
    color: "text-amber-600 dark:text-amber-400",
    border: "border-amber-200/60 dark:border-amber-800/30",
  },
];

export default function StatsRow({ stats, sosCount = 0, isLoading = false }) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="bg-card border border-border rounded-xl p-4">
            <Skeleton variant="avatar" className="w-10 h-10 rounded-xl mb-3" />
            <Skeleton variant="title" className="mb-2" />
            <Skeleton variant="text" className="w-16" />
          </div>
        ))}
      </div>
    );
  }

  const values = {
    activeSos: sosCount,
    totalPlaces: stats?.totalPlaces ?? 0,
    totalHotels: stats?.totalHotels ?? 0,
    totalJeeps: stats?.totalJeeps ?? 0,
  };

  return (
    <StaggerContainer
      className="grid grid-cols-2 lg:grid-cols-4 gap-3"
      staggerDelay={0.06}
    >
      {STAT_CONFIG.map((card) => {
        const count = values[card.key];
        const hasAlert = card.pulse && count > 0;

        return (
          <StaggerItem key={card.key}>
            <div
              className={cn(
                "relative bg-card border rounded-xl p-4 overflow-hidden",
                "transition-all duration-150 hover:shadow-sm",
                card.border,
              )}
            >
              {/* Subtle background wash */}
              <div
                className={cn(
                  "absolute inset-0 opacity-30 pointer-events-none",
                  card.bg,
                )}
              />

              <div className="relative z-10">
                {/* Icon row */}
                <div className="flex items-center justify-between mb-3">
                  <div
                    className={cn(
                      "w-10 h-10 rounded-xl flex items-center justify-center text-xl",
                      card.bg,
                    )}
                  >
                    {card.icon}
                  </div>

                  {/* Pulsing live dot for active SOS */}
                  {hasAlert && (
                    <span className="relative flex h-2.5 w-2.5">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
                      <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500" />
                    </span>
                  )}
                </div>

                {/* Count */}
                <p
                  className={cn(
                    "font-heading font-bold text-2xl leading-none mb-1",
                    card.color,
                  )}
                >
                  {count}
                </p>

                {/* Label */}
                <p className="text-xs text-muted-foreground font-medium">
                  {card.label}
                </p>
              </div>
            </div>
          </StaggerItem>
        );
      })}
    </StaggerContainer>
  );
}
