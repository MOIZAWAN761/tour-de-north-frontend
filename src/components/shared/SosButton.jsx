import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * SosButton
 *
 * Emergency SOS button. Two variants:
 *
 * circle (default) — large pulsing circle used in HeroSection.
 *   Custom implementation — no shadcn equivalent for this shape.
 *   Requires sos-pulse keyframe in index.css.
 *
 * pill — compact horizontal button used in nav or toolbars.
 *   Uses shadcn Button with custom className.
 *
 * Usage:
 *   <SosButton onClick={handleSos} />
 *   <SosButton variant="pill" size="sm" onClick={handleSos} />
 */
export default function SosButton({
  onClick,
  variant = "circle", // 'circle' | 'pill'
  size = "md", // 'sm' | 'md' | 'lg'  (circle only)
}) {
  // ── Pill variant — shadcn Button ───────────────────────────────────────────
  if (variant === "pill") {
    return (
      <Button
        onClick={onClick}
        aria-label="Send emergency SOS alert"
        className={cn(
          "rounded-full font-bold gap-2",
          "bg-destructive hover:bg-destructive/90",
          "text-destructive-foreground",
          "shadow-lg shadow-destructive/40",
          "transition-all duration-150",
          "hover:scale-[1.03] active:scale-[0.97]",
        )}
      >
        <span className="text-base">🆘</span>
        Emergency SOS
      </Button>
    );
  }

  // ── Circle variant — custom (no shadcn equivalent) ─────────────────────────
  const dimensions = {
    sm: { outer: "w-14 h-14", icon: "text-lg", label: "text-[9px]" },
    md: { outer: "w-[72px] h-[72px]", icon: "text-xl", label: "text-[11px]" },
    lg: { outer: "w-[88px] h-[88px]", icon: "text-2xl", label: "text-[13px]" },
  };

  const d = dimensions[size];

  return (
    <div className="flex flex-col items-center gap-2">
      {/* Position wrapper for pulse rings */}
      <div className="relative">
        {/* Pulse ring 1 */}
        <span
          className="absolute inset-[-6px] rounded-full border-2 border-destructive pointer-events-none"
          style={{ animation: "sos-pulse 2s ease-out infinite" }}
        />

        {/* Pulse ring 2 — offset start */}
        <span
          className="absolute inset-[-6px] rounded-full border-2 border-destructive pointer-events-none"
          style={{ animation: "sos-pulse 2s ease-out infinite 0.75s" }}
        />

        {/* Main button */}
        <button
          onClick={onClick}
          aria-label="Send emergency SOS alert"
          className={cn(
            "relative flex flex-col items-center justify-center gap-0.5",
            "rounded-full border-[3px] border-white/25",
            "bg-destructive text-destructive-foreground",
            "cursor-pointer transition-all duration-150",
            "hover:scale-[1.07] active:scale-[0.96]",
            d.outer,
          )}
          style={{
            boxShadow:
              "0 0 0 4px rgba(220,38,38,0.2), 0 8px 24px rgba(220,38,38,0.4)",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.boxShadow =
              "0 0 0 6px rgba(220,38,38,0.25), 0 12px 32px rgba(220,38,38,0.55)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.boxShadow =
              "0 0 0 4px rgba(220,38,38,0.2), 0 8px 24px rgba(220,38,38,0.4)";
          }}
        >
          <span className={cn("leading-none", d.icon)}>🆘</span>
          <span
            className={cn(
              "font-extrabold tracking-widest leading-none",
              d.label,
            )}
          >
            SOS
          </span>
        </button>
      </div>

      <span className="text-[10px] text-muted font-medium">Emergency</span>
    </div>
  );
}
