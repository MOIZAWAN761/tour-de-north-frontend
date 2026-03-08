import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * SaveButton
 *
 * Heart save/unsave button using shadcn Button (variant="ghost", size="icon").
 * Used in place tiles, hotel list items, jeep list items.
 *
 * Only render this component when usePermissions().canSave is true.
 * Admin components never show save buttons.
 *
 * Usage:
 *   const { canSave } = usePermissions()
 *
 *   {canSave && (
 *     <SaveButton
 *       isSaved={item.isSaved}
 *       onSave={() => dispatch(savePlace(item.id))}
 *       onUnsave={() => dispatch(unsavePlace(item.id))}
 *       isLoading={savingId === item.id}
 *     />
 *   )}
 */
export default function SaveButton({
  isSaved = false,
  onSave,
  onUnsave,
  isLoading = false,
  size = "md", // 'sm' | 'md'
  className = "",
}) {
  const handleClick = (e) => {
    e.stopPropagation(); // prevent parent card navigation
    if (isLoading) return;
    isSaved ? onUnsave?.() : onSave?.();
  };

  const sizeClasses = {
    sm: "h-7 w-7 text-sm",
    md: "h-8 w-8 text-base",
  };

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={handleClick}
      disabled={isLoading}
      aria-label={isSaved ? "Remove from saved" : "Save"}
      title={isSaved ? "Remove from saved" : "Save"}
      className={cn(
        "shrink-0 rounded-lg border border-border",
        "transition-all duration-150",
        isSaved
          ? "bg-red-50 border-red-200 text-red-500 hover:bg-red-100"
          : "bg-card hover:border-red-200 hover:text-red-400",
        sizeClasses[size],
        className,
      )}
    >
      {isLoading ? (
        // Small spinner while API call is in flight
        <span
          className="block w-3 h-3 rounded-full border-2 border-border border-t-primary"
          style={{ animation: "spin 0.6s linear infinite" }}
        />
      ) : (
        <span className="leading-none">{isSaved ? "♥" : "♡"}</span>
      )}
    </Button>
  );
}
