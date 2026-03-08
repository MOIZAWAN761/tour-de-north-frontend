import { useNavigate } from "react-router-dom";
import Skeleton from "@/components/shared/Skeleton";
import { FadeSlideIn } from "@/styles/animations/PageTransition";
import { cn } from "@/lib/utils";

/**
 * LostFoundAlert
 *
 * Amber alert card shown when there are active lost & found reports.
 * Hidden when count is 0 — no empty state needed here.
 *
 * Props:
 *   alerts    — array from useHomeData().lostFoundAlerts
 *   count     — total active report count
 *   isLoading — show skeleton
 */
export default function LostFoundAlert({
  alerts = [],
  count = 0,
  isLoading = false,
}) {
  const navigate = useNavigate();

  if (isLoading) {
    return (
      <div className="flex items-center gap-3 p-3.5 bg-card border border-border rounded-xl">
        <Skeleton variant="avatar" className="w-10 h-10 rounded-xl" />
        <div className="flex-1">
          <Skeleton variant="title" className="mb-1.5" />
          <Skeleton variant="text" className="w-40" />
        </div>
      </div>
    );
  }

  // Don't render if no active alerts
  if (!count && !alerts.length) return null;

  // Build summary of item types
  const types = [...new Set(alerts.map((a) => a.itemType).filter(Boolean))];
  const typeSummary = types.length
    ? types.slice(0, 3).join(" · ")
    : "Items reported";

  return (
    <FadeSlideIn>
      <button
        onClick={() => navigate("/lost-found")}
        className={cn(
          "relative w-full flex items-center gap-3 px-4 py-3 text-left",
          "bg-card border border-amber-200 dark:border-amber-800/50 rounded-xl",
          "hover:shadow-sm hover:border-amber-300 dark:hover:border-amber-700",
          "transition-all duration-150 overflow-hidden cursor-pointer",
        )}
      >
        {/* Left accent bar */}
        <div className="absolute left-0 top-0 bottom-0 w-1 bg-amber-500 rounded-l-xl" />

        {/* Icon */}
        <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/40 flex items-center justify-center text-lg shrink-0">
          ⚠️
        </div>

        {/* Text */}
        <div className="flex-1 min-w-0">
          <p className="font-heading font-bold text-[13px] text-foreground mb-0.5">
            {count} active report{count !== 1 ? "s" : ""} near your area
          </p>
          <p className="text-[11px] text-muted-foreground truncate">
            {typeSummary} — tap to help or report
          </p>
        </div>

        {/* Arrow */}
        <span className="text-muted-foreground text-sm shrink-0">›</span>
      </button>
    </FadeSlideIn>
  );
}
