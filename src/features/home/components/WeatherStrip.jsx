import { useNavigate } from "react-router-dom";
import Skeleton from "@/components/shared/Skeleton";
import { FadeIn } from "@/styles/animations/PageTransition";
import { cn } from "@/lib/utils";

/**
 * WeatherStrip
 *
 * Compact weather bar showing current conditions + 4-day forecast.
 * Clicking navigates to full weather module.
 *
 * Props:
 *   region    — currently selected region string
 *   isLoading — show skeletons while weather API loads
 *
 * NOTE: Weather API integration is pending.
 * This component renders placeholder data until the weather
 * module is built. Replace weatherData with real RTK Query data.
 */

// Placeholder — replace with real API data when weather module is built
const PLACEHOLDER_WEATHER = {
  temp: 12,
  condition: "Partly Cloudy",
  icon: "⛅",
  forecast: [
    { day: "Thu", icon: "☀️", temp: 15 },
    { day: "Fri", icon: "🌧️", temp: 9 },
    { day: "Sat", icon: "🌨️", temp: 6 },
    { day: "Sun", icon: "⛅", temp: 11 },
  ],
};

export default function WeatherStrip({
  region = "Naran Valley",
  isLoading = false,
}) {
  const navigate = useNavigate();
  const weather = PLACEHOLDER_WEATHER;

  if (isLoading) {
    return (
      <div className="flex items-center gap-4 p-3.5 bg-card border border-border rounded-xl">
        <Skeleton variant="avatar" className="w-10 h-10" />
        <div className="flex-1">
          <Skeleton variant="title" className="mb-1.5" />
          <Skeleton variant="text" className="w-24" />
        </div>
        <div className="hidden sm:flex gap-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} variant="card" className="w-12 h-14" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <FadeIn>
      <button
        onClick={() => navigate("/weather")}
        className={cn(
          "w-full flex items-center gap-4 p-3.5 text-left",
          "bg-card border border-border rounded-xl",
          "hover:border-primary/30 hover:shadow-sm transition-all duration-150",
          "cursor-pointer",
        )}
      >
        {/* Current weather */}
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <span className="text-3xl shrink-0">{weather.icon}</span>
          <div className="min-w-0">
            <p className="font-heading font-bold text-xl text-foreground leading-none">
              {weather.temp}°C
            </p>
            <p className="text-xs text-muted-foreground mt-0.5 truncate">
              {region} · {weather.condition}
            </p>
          </div>
        </div>

        {/* 4-day forecast — hidden on very small screens */}
        <div className="hidden sm:flex items-center gap-2 shrink-0">
          {weather.forecast.map((day) => (
            <div
              key={day.day}
              className="flex flex-col items-center gap-1 px-2.5 py-2 rounded-lg bg-background border border-border min-w-[46px]"
            >
              <span className="text-[9px] font-semibold text-muted-foreground uppercase tracking-wide">
                {day.day}
              </span>
              <span className="text-sm">{day.icon}</span>
              <span className="text-[11px] font-semibold text-foreground">
                {day.temp}°
              </span>
            </div>
          ))}
        </div>

        {/* Arrow */}
        <span className="text-muted-foreground text-sm shrink-0 hidden sm:block">
          ›
        </span>
      </button>
    </FadeIn>
  );
}
