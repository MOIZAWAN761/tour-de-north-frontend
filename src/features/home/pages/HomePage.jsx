import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useHomeData } from "@/features/home/hooks/useHomeData";
import HeroSection from "@/features/home/components/HeroSection";
import WeatherStrip from "@/features/home/components/WeatherStrip";
import ModuleGrid from "@/features/home/components/ModuleGrid";
import TrendingPlaces from "@/features/home/components/TrendingPlaces";
import HotelsList from "@/features/home/components/HotelList";
import JeepsList from "@/features/home/components/JeepList";
import LostFoundAlert from "@/features/home/components/LostFoundAlert";
import SavedItems from "@/features/home/components/SavedItems";

/**
 * HomePage
 *
 * Default landing page for authenticated users (role: user).
 * Rendered inside MainLayout which provides TopNav + ScrollArea.
 *
 * Layout:
 *   HeroSection          (greeting, search, region chips, SOS)
 *   WeatherStrip         (current + 4-day forecast)
 *   ModuleGrid           (5 quick access icons)
 *   ── 2-column grid ──
 *   Left:  TrendingPlaces + HotelsList
 *   Right: JeepsList + LostFoundAlert + SavedItems
 *
 * Data: all fetched via useHomeData → RTK Query → baseApi
 * Caching: 5 min — back navigation is instant
 */
export default function HomePage() {
  const navigate = useNavigate();
  const [region, setRegion] = useState(null);

  const {
    trendingPlaces,
    hotels,
    jeeps,
    savedPlaces,
    savedJeeps,
    lostFoundAlerts,
    lostFoundCount,
    placesLoading,
    hotelsLoading,
    jeepsLoading,
    savedLoading,
    lostFoundLoading,
    } = useHomeData();
    console.log(trendingPlaces,hotels,jeeps,savedPlaces,savedJeeps,lostFoundAlerts);

  // SOS handler — navigate to SOS page
  // SOS module will handle the actual API call and confirmation
  const handleSos = () => {
    navigate("/home/sos");
  };

  return (
    <div className="min-h-full">
      {/* ── Hero ── */}
      <HeroSection region={region} onRegion={setRegion} onSos={handleSos} />

      {/* ── Content sections ── */}
      <div className="px-6 py-5 flex flex-col gap-5 max-w-[1200px] mx-auto">
        {/* Weather */}
        <WeatherStrip region={region ?? "Naran Valley"} />

        {/* Module quick access grid */}
        <div>
          <SectionHeader title="Quick Access" />
          <ModuleGrid lostFoundCount={lostFoundCount} />
        </div>

        {/* 2-column content grid */}
        <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_1fr] gap-5">
          {/* ── Left column ── */}
          <div className="flex flex-col gap-5">
            {/* Trending Places */}
            <div>
              <SectionHeader
                title="🔥 Trending Places"
                actionLabel="See all"
                onAction={() => navigate("/places")}
              />
              <div className="bg-card border border-border rounded-xl p-3">
                <TrendingPlaces
                  places={trendingPlaces}
                  isLoading={placesLoading}
                />
              </div>
            </div>

            {/* Hotels */}
            <div>
              <SectionHeader
                title="🏨 Available Hotels"
                actionLabel="See all"
                onAction={() => navigate("/hotels")}
              />
              <div className="bg-card border border-border rounded-xl p-1.5">
                <HotelsList hotels={hotels} isLoading={hotelsLoading} />
              </div>
            </div>
          </div>

          {/* ── Right column ── */}
          <div className="flex flex-col gap-5">
            {/* Jeeps */}
            <div>
              <SectionHeader
                title="🚙 Available Jeeps"
                actionLabel="See all"
                onAction={() => navigate("/jeeps")}
              />
              <div className="bg-card border border-border rounded-xl p-1.5">
                <JeepsList jeeps={jeeps} isLoading={jeepsLoading} />
              </div>
            </div>

            {/* Lost & Found alert — only renders when count > 0 */}
            <div>
              <SectionHeader
                title="🔍 Lost & Found"
                actionLabel="View all"
                onAction={() => navigate("/lost-found")}
              />
              <LostFoundAlert
                alerts={lostFoundAlerts}
                count={lostFoundCount}
                isLoading={lostFoundLoading}
              />
            </div>

            {/* Saved items */}
            <div>
              <SectionHeader
                title="📌 My Saved"
                actionLabel="View all"
                onAction={() => navigate("/saved")}
              />
              <SavedItems
                savedPlaces={savedPlaces}
                savedJeeps={savedJeeps}
                isLoading={savedLoading}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Section header ────────────────────────────────────────────────────────────
function SectionHeader({ title, actionLabel, onAction }) {
  return (
    <div className="flex items-center justify-between mb-3">
      <h2 className="font-heading font-bold text-[15px] text-foreground tracking-tight">
        {title}
      </h2>
      {actionLabel && onAction && (
        <button
          onClick={onAction}
          className="flex items-center gap-1 text-[12px] font-medium text-primary hover:opacity-75 transition-opacity duration-150"
        >
          {actionLabel}
          <span>›</span>
        </button>
      )}
    </div>
  );
}
