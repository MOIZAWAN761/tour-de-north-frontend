import { useNavigate } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import SafetyBadge from "@/components/shared/SafetyBadge";
import SaveButton from "@/components/shared/SaveButton";
import Skeleton from "@/components/shared/Skeleton";
import EmptyState from "@/components/shared/EmptyState";
import { usePermissions } from "@/hooks/usePermissions";
import {
  StaggerContainer,
  StaggerItem,
} from "@/styles/animations/PageTransition";
import { cn } from "@/lib/utils";

/**
 * HotelsList
 *
 * Compact list of 3 hotels for the home page.
 * Each row: icon, name, region/season, status badge, save button.
 *
 * Props:
 *   hotels    — array from useHomeData().hotels
 *   isLoading — show skeleton rows
 */
export default function HotelsList({ hotels = [], isLoading = false }) {
  const navigate = useNavigate();
  const { canSave } = usePermissions();

  if (isLoading) {
    return (
      <div className="flex flex-col gap-1.5">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="flex items-center gap-3 p-2.5">
            <Skeleton variant="avatar" className="w-10 h-10 rounded-xl" />
            <div className="flex-1">
              <Skeleton variant="title" className="mb-1.5" />
              <Skeleton variant="text" className="w-28" />
            </div>
            <Skeleton variant="badge" />
          </div>
        ))}
      </div>
    );
  }

  if (!hotels.length) {
    return (
      <EmptyState
        icon="🏨"
        title="No hotels available"
        description="Check back soon for new listings."
        size="sm"
      />
    );
  }

  return (
    <StaggerContainer className="flex flex-col gap-0.5" staggerDelay={0.06}>
      {hotels.map((hotel) => (
        <StaggerItem key={hotel._id}>
          <div
            className={cn(
              "flex items-center gap-2.5 px-2.5 py-2 rounded-xl",
              "border border-transparent hover:bg-accent hover:border-border",
              "cursor-pointer transition-all duration-150 group",
            )}
            onClick={() => navigate(`/hotels/${hotel._id}`)}
          >
            {/* Thumb */}
            <div className="w-10 h-10 rounded-xl bg-primary/10 border border-border flex items-center justify-center text-lg shrink-0 group-hover:border-primary/30 transition-colors duration-150">
              🏨
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <p className="font-heading font-semibold text-[13px] text-foreground truncate">
                {hotel.name}
              </p>
              <div className="flex items-center gap-1.5 mt-0.5">
                <SafetyBadge
                  status={hotel.safetyStatus ?? "safe"}
                  variant="dot"
                />
                <span className="text-[11px] text-muted-foreground truncate">
                  {hotel.region}
                  {hotel.season ? ` · ${hotel.season}` : ""}
                </span>
              </div>
            </div>

            {/* Status + Save */}
            <div className="flex items-center gap-1.5 shrink-0">
              <Badge
                variant="outline"
                className={cn(
                  "text-[10px] font-semibold",
                  hotel.isOpen
                    ? "bg-green-50 text-green-700 border-green-200 dark:bg-green-950/40 dark:text-green-400 dark:border-green-800"
                    : "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-800",
                )}
              >
                {hotel.isOpen ? "Open" : "Seasonal"}
              </Badge>

              {canSave && (
                <SaveButton
                  isSaved={hotel.isSaved ?? false}
                  size="sm"
                  onSave={() => {
                    /* wired in Phase 4 */
                  }}
                  onUnsave={() => {
                    /* wired in Phase 4 */
                  }}
                />
              )}
            </div>
          </div>
        </StaggerItem>
      ))}
    </StaggerContainer>
  );
}
