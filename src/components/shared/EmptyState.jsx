import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * EmptyState
 *
 * Consistent empty state used across every feature.
 * Action button uses shadcn Button (variant="outline").
 *
 * Usage:
 *   <EmptyState
 *     icon="📍"
 *     title="No places found"
 *     description="Try adjusting your region filter."
 *     action={{ label: 'Clear filters', onClick: handleClear }}
 *   />
 */
export default function EmptyState({
  icon = "📭",
  title = "Nothing here yet",
  description = "",
  action = null, // { label: string, onClick: fn }
  size = "md", // 'sm' | 'md' | 'lg'
  className = "",
}) {
  const sizes = {
    sm: {
      wrap: "py-5 px-4",
      icon: "text-2xl",
      title: "text-sm",
      desc: "text-xs",
    },
    md: {
      wrap: "py-8 px-5",
      icon: "text-3xl",
      title: "text-base",
      desc: "text-sm",
    },
    lg: {
      wrap: "py-12 px-6",
      icon: "text-4xl",
      title: "text-lg",
      desc: "text-sm",
    },
  };

  const s = sizes[size];

  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center text-center w-full gap-2",
        s.wrap,
        className,
      )}
    >
      <span className={s.icon}>{icon}</span>

      <span className={cn("font-semibold text-theme font-heading", s.title)}>
        {title}
      </span>

      {description && (
        <span
          className={cn("text-muted max-w-[280px] leading-relaxed", s.desc)}
        >
          {description}
        </span>
      )}

      {action && (
        <Button
          variant="outline"
          size="sm"
          onClick={action.onClick}
          className="mt-1"
        >
          {action.label}
        </Button>
      )}
    </div>
  );
}
