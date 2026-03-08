import { Skeleton as ShadcnSkeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

/**
 * Skeleton
 *
 * Thin wrapper around shadcn <Skeleton /> with preset variants.
 * shadcn Skeleton already handles the shimmer animation and
 * respects your CSS variable system via its bg-muted class.
 *
 * Variants:
 *   text    — single text line
 *   title   — wider heading line
 *   card    — full block
 *   avatar  — circle
 *   tile    — image tile shape
 *   badge   — small pill
 *
 * Usage:
 *   <Skeleton />                           default text line
 *   <Skeleton variant="avatar" />          circle
 *   <Skeleton variant="card" className="h-32" />
 *   <Skeleton count={3} />                 3 stacked lines
 */
export default function Skeleton({
  variant = "text",
  count = 1,
  className = "",
}) {
  const variantClasses = {
    text: "h-3.5 w-full rounded-md",
    title: "h-5 w-3/5 rounded-md",
    card: "h-20 w-full rounded-xl",
    avatar: "h-10 w-10 rounded-full shrink-0",
    tile: "h-[90px] w-[130px] rounded-xl shrink-0",
    badge: "h-5 w-14 rounded-full",
  };

  if (count === 1) {
    return (
      <ShadcnSkeleton className={cn(variantClasses[variant], className)} />
    );
  }

  return (
    <div className="flex flex-col gap-1.5">
      {Array.from({ length: count }).map((_, i) => (
        <ShadcnSkeleton
          key={i}
          className={cn(
            variantClasses[variant],
            // Last line shorter — looks like natural text
            variant === "text" && i === count - 1 && "w-[70%]",
            className,
          )}
        />
      ))}
    </div>
  );
}
