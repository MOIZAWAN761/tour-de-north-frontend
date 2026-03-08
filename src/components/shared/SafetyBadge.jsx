import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

/**
 * SafetyBadge
 *
 * Displays place safety status using shadcn Badge.
 * Uses cn() to apply color variants — matches your existing pattern.
 *
 * Status values (from backend places API):
 *   safe    → green
 *   caution → amber
 *   danger  → red
 *
 * Variants:
 *   dot     — colored dot only (for compact list meta rows)
 *   badge   — dot + label (default, for cards and tiles)
 *   full    — larger pill with icon (for detail pages)
 *
 * Usage:
 *   <SafetyBadge status="safe" />
 *   <SafetyBadge status="caution" variant="dot" />
 *   <SafetyBadge status="danger" variant="full" />
 */

const STATUS_CONFIG = {
  safe: {
    label: "Safe",
    icon: "✓",
    dot: "bg-green-500",
    badge: "bg-green-50 text-green-700 border-green-200 hover:bg-green-50",
    full: "bg-green-50 text-green-700 border-green-300 hover:bg-green-50",
  },
  caution: {
    label: "Caution",
    icon: "⚠",
    dot: "bg-amber-500",
    badge: "bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-50",
    full: "bg-amber-50 text-amber-700 border-amber-300 hover:bg-amber-50",
  },
  danger: {
    label: "Danger",
    icon: "✕",
    dot: "bg-red-500",
    badge: "bg-red-50 text-red-700 border-red-200 hover:bg-red-50",
    full: "bg-red-50 text-red-700 border-red-300 hover:bg-red-50",
  },
};

export default function SafetyBadge({
  status = "safe",
  variant = "badge",
  className = "",
}) {
  const config = STATUS_CONFIG[status] ?? STATUS_CONFIG.safe;

  // ── Dot only ──────────────────────────────────────────────────────────────
  if (variant === "dot") {
    return (
      <span
        aria-label={config.label}
        title={config.label}
        className={cn(
          "inline-block w-[7px] h-[7px] rounded-full shrink-0",
          config.dot,
          className,
        )}
      />
    );
  }

  // ── Full variant (detail pages) ───────────────────────────────────────────
  if (variant === "full") {
    return (
      <Badge
        variant="outline"
        className={cn(
          "text-xs font-bold px-3 py-1 gap-1.5",
          config.full,
          className,
        )}
      >
        <span>{config.icon}</span>
        {config.label}
      </Badge>
    );
  }

  // ── Default badge ─────────────────────────────────────────────────────────
  return (
    <Badge
      variant="outline"
      className={cn(
        "text-[10px] font-semibold gap-1 shrink-0",
        config.badge,
        className,
      )}
    >
      <span className="text-[9px]">{config.icon}</span>
      {config.label}
    </Badge>
  );
}
