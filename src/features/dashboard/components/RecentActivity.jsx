import Skeleton from "@/components/shared/Skeleton";
import EmptyState from "@/components/shared/EmptyState";
import {
  FadeIn,
  StaggerContainer,
  StaggerItem,
} from "@/styles/animations/PageTransition";
import { cn } from "@/lib/utils";

/**
 * RecentActivity
 *
 * Chronological feed of admin-visible actions:
 *   place added, hotel updated, jeep registered,
 *   SOS resolved, lost report created, user registered.
 *
 * Props:
 *   activity  — array from useDashboardData().recentActivity
 *   isLoading — skeleton state
 */

const ACTION_CONFIG = {
  place_added: {
    icon: "📍",
    color: "bg-blue-100 dark:bg-blue-950/50",
    text: "text-blue-600 dark:text-blue-400",
  },
  hotel_added: { icon: "🏨", color: "bg-primary/10", text: "text-primary" },
  hotel_updated: { icon: "🏨", color: "bg-primary/10", text: "text-primary" },
  jeep_registered: {
    icon: "🚙",
    color: "bg-amber-100 dark:bg-amber-950/50",
    text: "text-amber-600 dark:text-amber-400",
  },
  sos_resolved: {
    icon: "✅",
    color: "bg-green-100 dark:bg-green-950/50",
    text: "text-green-600 dark:text-green-400",
  },
  sos_created: {
    icon: "🆘",
    color: "bg-red-100 dark:bg-red-950/50",
    text: "text-red-600 dark:text-red-400",
  },
  lost_report: {
    icon: "🔍",
    color: "bg-purple-100 dark:bg-purple-950/50",
    text: "text-purple-600 dark:text-purple-400",
  },
  user_registered: {
    icon: "👤",
    color: "bg-teal-100 dark:bg-teal-950/50",
    text: "text-teal-600 dark:text-teal-400",
  },
  default: { icon: "📋", color: "bg-accent", text: "text-muted-foreground" },
};

export default function RecentActivity({ activity = [], isLoading = false }) {
  if (isLoading) {
    return (
      <div className="flex flex-col gap-0">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="flex items-center gap-3 px-1 py-2.5">
            <Skeleton
              variant="avatar"
              className="w-8 h-8 rounded-lg shrink-0"
            />
            <div className="flex-1">
              <Skeleton variant="text" className="mb-1" />
              <Skeleton variant="text" className="w-20" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (!activity.length) {
    return (
      <EmptyState
        icon="📋"
        title="No recent activity"
        description="Actions will appear here as the team works."
        size="sm"
      />
    );
  }

  return (
    <FadeIn>
      <StaggerContainer className="flex flex-col" staggerDelay={0.04}>
        {activity.map((item, i) => {
          const config = ACTION_CONFIG[item.type] ?? ACTION_CONFIG.default;

          return (
            <StaggerItem key={item._id ?? i}>
              <div
                className={cn(
                  "flex items-start gap-3 px-1 py-2.5",
                  "border-b border-border last:border-0",
                )}
              >
                {/* Icon */}
                <div
                  className={cn(
                    "w-8 h-8 rounded-lg flex items-center justify-center text-sm shrink-0 mt-0.5",
                    config.color,
                  )}
                >
                  {config.icon}
                </div>

                {/* Text */}
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-foreground leading-snug">
                    <span className="font-medium">
                      {item.actorName ?? "Admin"}
                    </span>{" "}
                    <span className="text-muted-foreground">
                      {item.description}
                    </span>
                  </p>
                  <p className="text-[10px] text-muted-foreground mt-0.5">
                    {item.timeAgo ?? ""}
                  </p>
                </div>
              </div>
            </StaggerItem>
          );
        })}
      </StaggerContainer>
    </FadeIn>
  );
}
