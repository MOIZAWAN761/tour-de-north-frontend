import { useNavigate } from "react-router-dom";
import {
  StaggerContainer,
  StaggerItem,
} from "@/styles/animations/PageTransition";
import Skeleton from "@/components/shared/Skeleton";
import { cn } from "@/lib/utils";

/**
 * ModuleGrid
 *
 * 5-icon quick access grid for all app modules.
 * Each card shows icon, name, count/status, and navigates on click.
 * Stagger animation — cards appear 50ms apart.
 *
 * Props:
 *   lostFoundCount — number shown as badge on Lost & Found card
 */

const MODULES = [
  {
    key: "places",
    label: "Places",
    icon: "📍",
    path: "/places",
    count: "48 active",
    color: "text-blue-600 dark:text-blue-400",
    bg: "bg-blue-50 dark:bg-blue-950/40",
    border: "hover:border-blue-300 dark:hover:border-blue-700",
    top: "bg-blue-500",
  },
  {
    key: "hotels",
    label: "Hotels",
    icon: "🏨",
    path: "/hotels",
    count: "32 listed",
    color: "text-primary",
    bg: "bg-primary/8",
    border: "hover:border-primary/40",
    top: "bg-primary",
  },
  {
    key: "jeeps",
    label: "Jeeps",
    icon: "🚙",
    path: "/jeeps",
    count: "76 drivers",
    color: "text-amber-600 dark:text-amber-400",
    bg: "bg-amber-50 dark:bg-amber-950/40",
    border: "hover:border-amber-300 dark:hover:border-amber-700",
    top: "bg-amber-500",
  },
  {
    key: "lost-found",
    label: "Lost & Found",
    icon: "🔍",
    path: "/lost-found",
    count: null, // replaced by lostFoundCount prop
    color: "text-purple-600 dark:text-purple-400",
    bg: "bg-purple-50 dark:bg-purple-950/40",
    border: "hover:border-purple-300 dark:hover:border-purple-700",
    top: "bg-purple-500",
    badge: true,
  },
  {
    key: "weather",
    label: "Weather",
    icon: "🌤️",
    path: "/weather",
    count: "Live forecast",
    color: "text-teal-600 dark:text-teal-400",
    bg: "bg-teal-50 dark:bg-teal-950/40",
    border: "hover:border-teal-300 dark:hover:border-teal-700",
    top: "bg-teal-500",
  },
];

export default function ModuleGrid({ lostFoundCount = 0, isLoading = false }) {
  const navigate = useNavigate();

  if (isLoading) {
    return (
      <div className="grid grid-cols-5 gap-2.5">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} variant="card" className="h-[100px] rounded-xl" />
        ))}
      </div>
    );
  }

  return (
    <StaggerContainer
      className="grid grid-cols-5 gap-2.5 max-sm:grid-cols-3"
      staggerDelay={0.05}
    >
      {MODULES.map((mod) => {
        const count = mod.badge
          ? lostFoundCount > 0
            ? `${lostFoundCount} active`
            : "0 active"
          : mod.count;

        return (
          <StaggerItem key={mod.key}>
            <button
              onClick={() => navigate(mod.path)}
              className={cn(
                "relative w-full flex flex-col items-center gap-2 pt-4 pb-3 px-2",
                "bg-card border border-border rounded-xl",
                "transition-all duration-150 group overflow-hidden",
                "hover:-translate-y-0.5 hover:shadow-md cursor-pointer",
                mod.border,
              )}
            >
              {/* Top color accent — appears on hover */}
              <div
                className={cn(
                  "absolute top-0 left-0 right-0 h-0.5 rounded-t-xl opacity-0 transition-opacity duration-150",
                  "group-hover:opacity-100",
                  mod.top,
                )}
              />

              {/* Icon */}
              <div
                className={cn(
                  "w-12 h-12 rounded-xl flex items-center justify-center text-2xl",
                  "transition-transform duration-150 group-hover:scale-110",
                  mod.bg,
                )}
              >
                {mod.icon}
              </div>

              {/* Label */}
              <span className="font-heading font-semibold text-[12px] text-foreground leading-tight text-center">
                {mod.label}
              </span>

              {/* Count */}
              <span className="text-[10px] text-muted-foreground leading-none">
                {count}
              </span>

              {/* Unread badge — Lost & Found only */}
              {mod.badge && lostFoundCount > 0 && (
                <span className="absolute top-2 right-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[9px] font-bold text-white">
                  {lostFoundCount}
                </span>
              )}
            </button>
          </StaggerItem>
        );
      })}
    </StaggerContainer>
  );
}
