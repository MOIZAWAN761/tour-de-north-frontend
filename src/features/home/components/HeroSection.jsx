import { useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { Input } from "@/components/ui/input";
import SosButton from "@/components/shared/SosButton";
import { RegionChipGroup } from "@/components/shared/ReigonChip";
import {
  FadeSlideIn,
  StaggerContainer,
  StaggerItem,
} from "@/styles/animations/PageTransition";
import { cn } from "@/lib/utils";

/**
 * HeroSection
 *
 * Top section of home page.
 * Contains: greeting, title, region chips, search bar, SOS button.
 *
 * Props:
 *   region    — currently selected region (string | null)
 *   onRegion  — region change handler
 *   onSos     — SOS button handler
 */
export default function HeroSection({ region, onRegion, onSos }) {
  const { user } = useSelector((state) => state.auth);
  const navigate = useNavigate();
  const [search, setSearch] = useState("");

  const firstName = user?.name?.split(" ")[0] ?? "Traveller";

  const handleSearch = (e) => {
    if (e.key === "Enter" && search.trim()) {
      navigate(`/places?q=${encodeURIComponent(search.trim())}`);
    }
  };

  return (
    <section className="relative bg-card border-b border-border overflow-hidden px-6 pt-7 pb-6">
      {/* Subtle mountain silhouette background */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 right-0 w-72 opacity-[0.04] dark:opacity-[0.07]"
        viewBox="0 0 400 120"
        fill="currentColor"
        preserveAspectRatio="none"
      >
        <path d="M0 120 L80 40 L140 70 L200 20 L260 55 L320 10 L400 50 L400 120 Z" />
      </svg>

      {/* Green gradient wash at bottom */}
      <div className="pointer-events-none absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-primary/5 to-transparent" />

      {/* Content */}
      <div className="relative z-10 flex items-start justify-between gap-4">
        {/* Left */}
        <StaggerContainer className="flex-1 min-w-0" staggerDelay={0.07}>
          <StaggerItem>
            <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wide mb-1.5">
              👋 Good morning, {firstName}
            </p>
          </StaggerItem>

          <StaggerItem>
            <h1 className="font-heading font-bold text-[22px] leading-tight tracking-tight text-foreground mb-3">
              Explore{" "}
              <span className="text-primary">{region ?? "Kaghan Valley"}</span>
              <br />
              safely & confidently
            </h1>
          </StaggerItem>

          {/* Region chips */}
          <StaggerItem>
            <RegionChipGroup
              value={region}
              onChange={onRegion}
              includeAll
              className="mb-4"
            />
          </StaggerItem>

          {/* Search bar */}
          <StaggerItem>
            <div className="relative max-w-[420px]">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm pointer-events-none">
                🔍
              </span>
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={handleSearch}
                placeholder="Search places, hotels, jeeps…"
                className="pl-9 pr-4 h-10 bg-background border-border text-sm"
              />
              <kbd className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none hidden sm:flex h-5 select-none items-center gap-1 rounded border border-border bg-muted px-1.5 font-mono text-[10px] text-muted-foreground">
                ↵
              </kbd>
            </div>
          </StaggerItem>
        </StaggerContainer>

        {/* SOS Button — right side */}
        <FadeSlideIn delay={0.3} className="shrink-0 pt-2">
          <SosButton onClick={onSos} size="md" variant="circle" />
        </FadeSlideIn>
      </div>
    </section>
  );
}
