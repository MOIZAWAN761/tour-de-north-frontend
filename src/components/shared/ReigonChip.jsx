import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * RegionChip / RegionChipGroup
 *
 * Filter chips for Kaghan / Naran / Shogran regions.
 * Uses shadcn Button (variant="outline") with active state via cn().
 *
 * Single usage:
 *   <RegionChip label="Naran" isActive={region === 'Naran'} onClick={() => setRegion('Naran')} />
 *
 * Group usage (recommended — handles All + 3 regions):
 *   <RegionChipGroup value={region} onChange={setRegion} />
 *   <RegionChipGroup value={region} onChange={setRegion} includeAll={false} />
 */

const REGIONS = ["Kaghan", "Naran", "Shogran"];

// ── Single chip ──────────────────────────────────────────────────────────────
export default function RegionChip({
  label,
  isActive = false,
  onClick,
  className = "",
}) {
  return (
    <Button
      variant="outline"
      size="sm"
      onClick={onClick}
      className={cn(
        "rounded-full text-xs font-medium h-8 px-4 shrink-0",
        "transition-all duration-150",
        isActive
          ? "bg-primary text-primary-foreground border-primary hover:bg-primary/90 font-semibold"
          : "bg-card text-muted hover:border-primary hover:text-primary",
        className,
      )}
    >
      {label}
    </Button>
  );
}

// ── Chip group — convenience wrapper ────────────────────────────────────────
export function RegionChipGroup({
  value, // currently selected: string region | null for all
  onChange, // (value: string | null) => void
  includeAll = true,
  className = "",
}) {
  const options = [
    ...(includeAll ? [{ label: "All Regions", value: null }] : []),
    ...REGIONS.map((r) => ({ label: r, value: r })),
  ];

  return (
    <div className={cn("flex gap-2 flex-wrap", className)}>
      {options.map((opt) => (
        <RegionChip
          key={opt.label}
          label={opt.label}
          isActive={value === opt.value}
          onClick={() => onChange(opt.value)}
        />
      ))}
    </div>
  );
}
