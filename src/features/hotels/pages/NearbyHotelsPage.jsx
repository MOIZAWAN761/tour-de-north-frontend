
// src/features/hotels/pages/NearbyHotelsPage.jsx
// Opened when user taps "Hotels" button on a place detail page.
// URL: /home/places/:placeId/hotels  (or wherever your router maps it)
import { useState } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { ArrowLeft, MapPin, Loader2, Hotel as HotelIcon, Navigation } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { useGetNearbyHotelsQuery } from "@/store/api/hotelsApi";
import HotelCard, { HotelListItem } from "../components/HotelCard";

export default function NearbyHotelsPage() {
  const { placeId } = useParams();
  const navigate     = useNavigate();
  const location     = useLocation();

  // Place name passed via location.state from PlaceDetailPage (optional)
  const placeName = location.state?.placeName ?? "this place";

  const [radius, setRadius] = useState(10); // km

  const { data, isLoading, isError, isFetching } = useGetNearbyHotelsQuery(
    { placeId, radius },
    { skip: !placeId }
  );

  const hotels = data?.data ?? [];

  const handleHotelClick = (hotelId) => navigate(`/home/hotels/${hotelId}`);

  return (
    <div className="max-w-xl mx-auto pb-10">

      {/* ── Back ── */}
      <button onClick={() => navigate(-1)}
        className="group flex items-center gap-1.5 text-xs text-muted hover:text-theme transition-colors mb-4">
        <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
        Back to Place
      </button>

      {/* ── Header ── */}
      <div className="mb-5">
        <div className="flex items-center gap-2 mb-1">
          <div className="w-7 h-7 rounded-lg bg-[var(--primary)]/10 flex items-center justify-center shrink-0">
            <HotelIcon className="w-3.5 h-3.5 text-[var(--primary)]" />
          </div>
          <h1 className="text-lg font-heading font-bold text-theme">Nearby Hotels</h1>
        </div>
        <p className="text-xs text-muted pl-9">
          Hotels within <strong className="text-theme">{radius} km</strong> of {placeName}
        </p>
      </div>

      {/* ── Radius selector ── */}
      <div className="flex items-center gap-2 mb-4 overflow-x-auto pb-0.5 scrollbar-none">
        {[5, 10, 20, 30].map((r) => (
          <button
            key={r}
            onClick={() => setRadius(r)}
            className={cn(
              "px-3 py-1 rounded-full text-xs font-medium border transition-all whitespace-nowrap shrink-0",
              radius === r
                ? "bg-[var(--primary)] text-white border-[var(--primary)] shadow-sm"
                : "bg-card border-[var(--border)] text-muted hover:border-[var(--primary)] hover:text-[var(--primary)]"
            )}
          >
            {r} km
          </button>
        ))}
        {isFetching && <Loader2 className="w-3.5 h-3.5 text-muted animate-spin ml-1 shrink-0" />}
      </div>

      {/* ── Loading ── */}
      {isLoading && (
        <div className="space-y-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-[88px] w-full rounded-xl" />
          ))}
        </div>
      )}

      {/* ── Error ── */}
      {isError && !isLoading && (
        <div className="text-center py-10">
          <p className="text-muted text-sm">Failed to load nearby hotels.</p>
        </div>
      )}

      {/* ── Empty ── */}
      {!isLoading && !isError && hotels.length === 0 && (
        <div className="flex flex-col items-center justify-center py-16 gap-3 border border-dashed border-[var(--border)] rounded-2xl">
          <HotelIcon className="w-10 h-10 text-muted/20" />
          <p className="text-sm text-muted">No hotels found within {radius} km</p>
          <p className="text-xs text-muted/60">Try increasing the search radius</p>
        </div>
      )}

      {/* ── Hotel list (list view with distance) ── */}
      {!isLoading && !isError && hotels.length > 0 && (
        <div className="space-y-2">
          {hotels.map((hotel) => (
            <NearbyHotelRow key={hotel.id} hotel={hotel} onClick={handleHotelClick} />
          ))}
        </div>
      )}
    </div>
  );
}

// ── Nearby hotel row — shows distance badge ────────────────────────────────
function NearbyHotelRow({ hotel, onClick }) {
  return (
    <div
      onClick={() => onClick(hotel.id)}
      className={cn(
        "flex items-center gap-3 p-3 bg-card border border-[var(--border)] rounded-xl",
        "cursor-pointer hover:border-[var(--primary)]/50 transition-all group",
        !hotel.isActive && "opacity-60"
      )}
    >
      {/* Thumbnail */}
      <div className="w-16 h-16 rounded-lg flex-shrink-0 overflow-hidden bg-[var(--border)]">
        {hotel.mainImage ? (
          <img src={hotel.mainImage} alt={hotel.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            loading="lazy" />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <HotelIcon className="w-6 h-6 text-muted/30" />
          </div>
        )}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <p className="font-semibold text-sm text-theme truncate group-hover:text-[var(--primary)] transition-colors">
          {hotel.name}
        </p>
        <div className="flex items-center gap-1 mt-0.5">
          <MapPin className="w-3 h-3 text-muted flex-shrink-0" />
          <span className="text-xs text-muted truncate">{hotel.address || hotel.region}</span>
        </div>
        {hotel.amenities?.length > 0 && (
          <div className="flex items-center gap-1 mt-1 flex-wrap">
            {hotel.amenities.slice(0, 2).map((a, i) => (
              <span key={i} className="px-1.5 py-0.5 rounded bg-[var(--border)] text-[10px] text-muted">
                {a.name ?? a}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Distance badge */}
      {hotel.distance !== undefined && (
        <div className="flex flex-col items-center shrink-0 gap-0.5">
          <div className="w-8 h-8 rounded-full bg-[var(--primary)]/10 flex items-center justify-center">
            <Navigation className="w-3.5 h-3.5 text-[var(--primary)]" />
          </div>
          <span className="text-[10px] font-medium text-[var(--primary)]">
            {hotel.distance} km
          </span>
        </div>
      )}
    </div>
  );
}