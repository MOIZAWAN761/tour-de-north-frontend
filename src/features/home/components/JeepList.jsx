import { useNavigate } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Skeleton from "@/components/shared/Skeleton";
import EmptyState from "@/components/shared/EmptyState";
import {
  StaggerContainer,
  StaggerItem,
} from "@/styles/animations/PageTransition";
import { cn } from "@/lib/utils";

/**
 * JeepsList
 *
 * Compact list of 3 available jeeps for the home page.
 * Each row: icon, driver name, plate, availability badge, call button.
 *
 * Props:
 *   jeeps     — array from useHomeData().jeeps
 *   isLoading — show skeleton rows
 */
export default function JeepsList({ jeeps = [], isLoading = false }) {
  const navigate = useNavigate();

  if (isLoading) {
    return (
      <div className="flex flex-col gap-1.5">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="flex items-center gap-3 p-2.5">
            <Skeleton variant="avatar" className="w-10 h-10 rounded-xl" />
            <div className="flex-1">
              <Skeleton variant="title" className="mb-1.5" />
              <Skeleton variant="text" className="w-24" />
            </div>
            <Skeleton variant="badge" />
          </div>
        ))}
      </div>
    );
  }

  if (!jeeps.length) {
    return (
      <EmptyState
        icon="🚙"
        title="No jeeps available"
        description="All drivers are currently on trips."
        size="sm"
      />
    );
  }

  return (
    <StaggerContainer className="flex flex-col gap-0.5" staggerDelay={0.06}>
      {jeeps.map((jeep) => {
        const isAvailable = jeep.isAvailable ?? false;

        return (
          <StaggerItem key={jeep._id}>
            <div
              className={cn(
                "flex items-center gap-2.5 px-2.5 py-2 rounded-xl",
                "border border-transparent hover:bg-accent hover:border-border",
                "cursor-pointer transition-all duration-150 group",
              )}
              onClick={() => navigate(`/jeeps/${jeep._id}`)}
            >
              {/* Thumb */}
              <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-border flex items-center justify-center text-lg shrink-0 group-hover:border-amber-300 dark:group-hover:border-amber-700 transition-colors duration-150">
                🚙
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <p className="font-heading font-semibold text-[13px] text-foreground truncate">
                  {jeep.jeepName ?? jeep.name ?? "Unnamed Jeep"}
                </p>
                <span className="text-[11px] text-muted-foreground truncate">
                  {jeep.driverName ?? "Driver"} · {jeep.plateNumber ?? "—"}
                </span>
              </div>

              {/* Availability badge + call button */}
              <div
                className="flex items-center gap-1.5 shrink-0"
                onClick={(e) => e.stopPropagation()}
              >
                <Badge
                  variant="outline"
                  className={cn(
                    "text-[10px] font-semibold",
                    isAvailable
                      ? "bg-green-50 text-green-700 border-green-200 dark:bg-green-950/40 dark:text-green-400 dark:border-green-800"
                      : "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-800",
                  )}
                >
                  {isAvailable ? "Available" : "On Trip"}
                </Badge>

                {/* Call button — only if available and has phone */}
                {isAvailable && jeep.driverPhone && (
                  <Button
                    variant="ghost"
                    size="icon"
                    asChild
                    className="h-7 w-7 rounded-lg text-primary hover:bg-primary/10"
                    title={`Call ${jeep.driverName}`}
                  >
                    <a href={`tel:${jeep.driverPhone}`}>📞</a>
                  </Button>
                )}
              </div>
            </div>
          </StaggerItem>
        );
      })}
    </StaggerContainer>
  );
}
