import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import EmptyState from "@/components/shared/EmptyState";
import Skeleton from "@/components/shared/Skeleton";
import { usePermissions } from "@/hooks/usePermissions";
import {
  FadeIn,
  StaggerContainer,
  StaggerItem,
} from "@/styles/animations/PageTransition";
import { cn } from "@/lib/utils";
import { CheckCheck, MessageCircle, Eye } from "lucide-react";

/**
 * SosQueue
 *
 * Live list of active SOS alerts.
 * Polled every 30s via dashboardApi.
 *
 * Each row:
 *   • User name + location + time
 *   • Status badge (pending / acknowledged / in-progress)
 *   • Actions: View | Acknowledge | Message (opens /messages/:userId)
 *
 * Props:
 *   sosQueue        — array from useDashboardData().sosQueue
 *   isLoading       — skeleton state
 *   onAcknowledge   — mutation handler
 *   onResolve       — mutation handler
 *   isAcknowledging — mutation loading state
 *   isResolving     — mutation loading state
 */

const STATUS_CONFIG = {
  pending: {
    label: "Pending",
    classes:
      "bg-red-50 text-red-700 border-red-200 dark:bg-red-950/40 dark:text-red-400 dark:border-red-800",
  },
  acknowledged: {
    label: "Acknowledged",
    classes:
      "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-800",
  },
  "in-progress": {
    label: "In Progress",
    classes:
      "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/40 dark:text-blue-400 dark:border-blue-800",
  },
};

export default function SosQueue({
  sosQueue = [],
  isLoading = false,
  onAcknowledge,
  onResolve,
  isAcknowledging = false,
  isResolving = false,
}) {
  const navigate = useNavigate();
  const { canAcknowledgeSos, canResolveSos } = usePermissions();
  const [actionTarget, setActionTarget] = useState(null);

  const handleAcknowledge = async (sos) => {
    setActionTarget(sos._id);
    try {
      await onAcknowledge(sos._id).unwrap();
      toast.success(`SOS acknowledged for ${sos.userName}`);
    } catch {
      toast.error("Failed to acknowledge SOS");
    } finally {
      setActionTarget(null);
    }
  };

  const handleResolve = async (sos) => {
    setActionTarget(sos._id);
    try {
      await onResolve(sos._id).unwrap();
      toast.success(`SOS resolved for ${sos.userName}`);
    } catch {
      toast.error("Failed to resolve SOS");
    } finally {
      setActionTarget(null);
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col gap-2">
        {Array.from({ length: 3 }).map((_, i) => (
          <div
            key={i}
            className="flex items-center gap-3 p-3 bg-card border border-border rounded-xl"
          >
            <Skeleton
              variant="avatar"
              className="w-10 h-10 rounded-xl shrink-0"
            />
            <div className="flex-1">
              <Skeleton variant="title" className="mb-1.5" />
              <Skeleton variant="text" className="w-32" />
            </div>
            <Skeleton variant="badge" />
          </div>
        ))}
      </div>
    );
  }

  if (!sosQueue.length) {
    return (
      <EmptyState
        icon="✅"
        title="No active SOS alerts"
        description="All clear. New alerts will appear here automatically."
        size="sm"
      />
    );
  }

  return (
    <FadeIn>
      <StaggerContainer className="flex flex-col gap-2" staggerDelay={0.05}>
        {sosQueue.map((sos) => {
          const statusConfig =
            STATUS_CONFIG[sos.status] ?? STATUS_CONFIG.pending;
          const isActioning = actionTarget === sos._id;
          const isPending = sos.status === "pending";
          const isAcked =
            sos.status === "acknowledged" || sos.status === "in-progress";

          return (
            <StaggerItem key={sos._id}>
              <div
                className={cn(
                  "flex items-start gap-3 p-3 bg-card border rounded-xl",
                  "transition-all duration-150",
                  isPending
                    ? "border-red-200 dark:border-red-800/50 bg-red-50/30 dark:bg-red-950/10"
                    : "border-border",
                )}
              >
                {/* User avatar placeholder */}
                <div className="w-10 h-10 rounded-xl bg-primary/10 border border-border flex items-center justify-center text-base shrink-0 font-bold text-primary font-heading">
                  {sos.userName?.[0]?.toUpperCase() ?? "?"}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-0.5">
                    <span className="font-semibold text-sm text-foreground">
                      {sos.userName ?? "Unknown User"}
                    </span>
                    <Badge
                      variant="outline"
                      className={cn(
                        "text-[10px] font-semibold h-4 px-1.5",
                        statusConfig.classes,
                      )}
                    >
                      {statusConfig.label}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground truncate">
                    📍 {sos.location ?? "Location unknown"} ·{" "}
                    {sos.timeAgo ?? "Just now"}
                  </p>
                  {sos.message && (
                    <p className="text-xs text-foreground/70 mt-1 line-clamp-1 italic">
                      "{sos.message}"
                    </p>
                  )}
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1 shrink-0">
                  {/* View detail */}
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 rounded-lg"
                    title="View SOS detail"
                    onClick={() => navigate(`/admin/sos/${sos._id}`)}
                  >
                    <Eye className="h-3.5 w-3.5" />
                  </Button>

                  {/* Message user — opens conversation */}
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 rounded-lg text-primary hover:bg-primary/10"
                    title="Message user"
                    onClick={() => navigate(`/messages/${sos.userId}`)}
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                  </Button>

                  {/* Acknowledge — only for pending */}
                  {canAcknowledgeSos && isPending && (
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-8 text-xs border-amber-300 text-amber-700 hover:bg-amber-50 dark:border-amber-700 dark:text-amber-400"
                      disabled={isActioning && isAcknowledging}
                      onClick={() => handleAcknowledge(sos)}
                    >
                      {isActioning && isAcknowledging ? "..." : "Acknowledge"}
                    </Button>
                  )}

                  {/* Resolve — only for acknowledged/in-progress */}
                  {canResolveSos && isAcked && (
                    <Button
                      size="sm"
                      className="h-8 text-xs bg-green-600 hover:bg-green-700 text-white"
                      disabled={isActioning && isResolving}
                      onClick={() => handleResolve(sos)}
                    >
                      <CheckCheck className="h-3 w-3 mr-1" />
                      {isActioning && isResolving ? "..." : "Resolve"}
                    </Button>
                  )}
                </div>
              </div>
            </StaggerItem>
          );
        })}
      </StaggerContainer>
    </FadeIn>
  );
}
