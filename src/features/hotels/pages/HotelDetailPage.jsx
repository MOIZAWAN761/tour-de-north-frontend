// src/features/hotels/pages/HotelDetailPage.jsx
import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  MapPin,
  Eye,
  Star,
  Phone,
  Mail,
  Navigation,
  Wifi,
  Heart,
  ImageIcon,
  ChevronRight,
  Calendar,
  CheckCircle,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import {
  useGetHotelByIdQuery,
  useSaveHotelMutation,
  useUnsaveHotelMutation,
} from "@/store/api/hotelsApi";
import { toast } from "sonner";

const MONTH_FULL = [
  "",
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

function Label({ children }) {
  return (
    <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted mb-2">
      {children}
    </p>
  );
}

// ── Tappable contact row (phone/email) ────────────────────────────────────────
// On mobile: phone opens dialer, email opens mail client
// On desktop: same behaviour (browser delegates to default app)
function ContactRow({
  icon: Icon,
  label,
  value,
  href,
  colorClass = "text-[var(--primary)]",
}) {
  return (
    <a
      href={href}
      // tel: and mailto: open native app on mobile, default handler on desktop
      className={cn(
        "flex items-center gap-3 px-3 py-2.5 rounded-xl border border-[var(--border)] bg-card",
        "hover:border-[var(--primary)]/50 hover:bg-[var(--primary)]/5 transition-all group",
      )}
      onClick={(e) => e.stopPropagation()}
    >
      <div
        className={cn(
          "w-9 h-9 rounded-xl flex items-center justify-center shrink-0",
          "bg-[var(--primary)]/10 group-hover:bg-[var(--primary)]/20 transition-colors",
        )}
      >
        <Icon className={cn("w-4 h-4", colorClass)} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-[10px] text-muted uppercase tracking-wide">
          {label}
        </p>
        <p className="text-sm font-medium text-theme truncate">{value}</p>
      </div>
      <ChevronRight className="w-4 h-4 text-muted group-hover:text-[var(--primary)] transition-colors shrink-0" />
    </a>
  );
}

function AmenityPill({ name }) {
  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs border border-[var(--border)] bg-card text-theme">
      <CheckCircle className="w-3 h-3 text-emerald-500 shrink-0" />
      {name}
    </span>
  );
}

export default function HotelDetailPage() {
  const { hotelId } = useParams();
  const navigate = useNavigate();

  const { data, isLoading, isError } = useGetHotelByIdQuery(hotelId);
  const hotel = data?.data;

  // ── Optimistic save (same pattern as PlaceDetailPage) ─────────────────────
  const [isSavedOptimistic, setIsSavedOptimistic] = useState(null);
  useEffect(() => {
    if (hotel?.isSaved !== undefined) setIsSavedOptimistic(hotel.isSaved);
  }, [hotel?.isSaved]);
  const isSaved = isSavedOptimistic ?? hotel?.isSaved ?? false;

  const [saveHotel, { isLoading: isSaving }] = useSaveHotelMutation();
  const [unsaveHotel, { isLoading: isUnsaving }] = useUnsaveHotelMutation();

  const handleSave = async () => {
    if (!hotel || isSaving || isUnsaving) return;
    const newSaved = !isSaved;
    setIsSavedOptimistic(newSaved);
    try {
      if (isSaved) {
        await unsaveHotel(hotel.id).unwrap();
        toast.success("Removed from saved");
      } else {
        await saveHotel(hotel.id).unwrap();
        toast.success("Hotel saved ♥");
      }
    } catch {
      setIsSavedOptimistic(isSaved);
      toast.error("Failed to update saved status");
    }
  };

  // ── Skeleton ──────────────────────────────────────────────────────────────
  if (isLoading) {
    return (
      <div className="max-w-xl mx-auto pb-10 space-y-4">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="w-full aspect-video max-h-64 rounded-2xl" />
        <Skeleton className="h-6 w-2/3" />
        <div className="flex gap-2">
          <Skeleton className="h-6 w-20 rounded-full" />
          <Skeleton className="h-6 w-24 rounded-full" />
        </div>
        <Skeleton className="h-20 w-full rounded-xl" />
        <Skeleton className="h-20 w-full rounded-xl" />
        <Skeleton className="h-3 w-10" />
        <div className="flex gap-1.5 flex-wrap">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-7 w-20 rounded-full" />
          ))}
        </div>
      </div>
    );
  }

  if (isError || !hotel) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-3">
        <MapPin className="w-10 h-10 text-muted/20" />
        <p className="text-sm text-muted font-medium">Hotel not found</p>
        <button
          onClick={() => navigate(-1)}
          className="text-xs text-[var(--primary)] hover:underline"
        >
          Go back
        </button>
      </div>
    );
  }

  const imgs = (hotel.additionalImages ?? []).filter((i) => i.url);
  const amenities = hotel.amenities ?? [];
  const phone = hotel.contact?.phone;
  const email = hotel.contact?.email;

  const seasonText = hotel.seasonal?.isAllSeason
    ? "Open all year round"
    : hotel.seasonal?.openFrom && hotel.seasonal?.openTo
      ? `Open ${MONTH_FULL[hotel.seasonal.openFrom]} – ${MONTH_FULL[hotel.seasonal.openTo]}`
      : null;

  return (
    <div className="max-w-xl mx-auto pb-10">
      {/* Back */}
      <button
        onClick={() => navigate(-1)}
        className="group flex items-center gap-1.5 text-xs text-muted hover:text-theme transition-colors mb-4"
      >
        <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
        Back to Hotels
      </button>

      {/* ── Hero ── */}
      <div className="relative w-full aspect-video max-h-64 rounded-2xl overflow-hidden bg-[var(--border)] mb-4">
        {hotel.mainImage ? (
          <img
            src={hotel.mainImage}
            alt={hotel.name}
            className="absolute inset-0 w-full h-full object-cover"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <ImageIcon className="w-12 h-12 text-muted/20" />
          </div>
        )}

        {/* Gradient */}
        <div className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-black/75 to-transparent pointer-events-none" />

        {/* Save button */}
        <button
          onClick={handleSave}
          disabled={isSaving || isUnsaving}
          aria-label={isSaved ? "Remove from saved" : "Save hotel"}
          className={cn(
            "absolute top-3 right-3 z-10 w-9 h-9 rounded-full flex items-center justify-center",
            "shadow-lg backdrop-blur-sm transition-all active:scale-90 disabled:opacity-50",
            isSaved
              ? "bg-red-500 text-white"
              : "bg-white/90 text-slate-500 hover:bg-white hover:text-red-500",
          )}
        >
          <Heart
            className={cn(
              "w-4 h-4 transition-transform",
              isSaved && "fill-current scale-110",
            )}
          />
        </button>

        {/* Bottom overlay */}
        <div className="absolute bottom-0 inset-x-0 px-4 pb-3 flex flex-col gap-1 pointer-events-none">
          <div className="flex gap-2">
            {hotel.seasonal?.isAllSeason && (
              <span className="px-2 py-0.5 rounded-full text-[11px] font-bold text-white bg-emerald-500">
                ALL SEASON
              </span>
            )}
            {!hotel.isActive && (
              <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-black/80 text-white">
                INACTIVE
              </span>
            )}
          </div>
          <h1 className="text-white font-bold text-base sm:text-lg leading-tight drop-shadow line-clamp-2">
            {hotel.name}
          </h1>
        </div>
      </div>

      {/* ── Meta row ── */}
      <div className="flex items-center gap-2 flex-wrap mb-5">
        <span className="inline-flex items-center gap-1 text-xs text-muted bg-card border border-[var(--border)] rounded-full px-2.5 py-1 font-medium">
          <MapPin className="w-3 h-3 text-[var(--primary)]" />
          {hotel.region}
        </span>
        {hotel.address && (
          <span className="text-xs text-muted truncate max-w-[200px]">
            {hotel.address}
          </span>
        )}
        {hotel.stats?.viewCount > 0 && (
          <span className="inline-flex items-center gap-1 text-xs text-muted">
            <Eye className="w-3 h-3" />
            {hotel.stats.viewCount.toLocaleString()}
          </span>
        )}
        {hotel.stats?.averageRating > 0 && (
          <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-500">
            <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
            {hotel.stats.averageRating.toFixed(1)}
            <span className="text-muted font-normal text-[11px]">
              ({hotel.stats.reviewCount})
            </span>
          </span>
        )}
      </div>

      {/* ── Season info card ── */}
      {seasonText && (
        <div className="flex items-center gap-3 p-3 rounded-xl bg-sky-50 border border-sky-200 mb-5">
          <div className="w-9 h-9 rounded-xl bg-sky-100 flex items-center justify-center shrink-0">
            <Calendar className="w-4 h-4 text-sky-600" />
          </div>
          <p className="text-sm font-medium text-sky-800">{seasonText}</p>
        </div>
      )}

      {/* ── Description ── */}
      {hotel.description && (
        <div className="mb-5">
          <Label>About</Label>
          <p className="text-sm text-muted leading-relaxed">
            {hotel.description}
          </p>
        </div>
      )}

      {/* ── Contact ── */}
      {(phone || email) && (
        <div className="mb-5">
          <Label>Contact</Label>
          <div className="flex flex-col gap-2">
            {phone && (
              <ContactRow
                icon={Phone}
                label="Phone"
                value={phone}
                href={`tel:${phone.replace(/\s/g, "")}`}
                // tel: scheme opens native dialer on mobile
                // On desktop: OS delegates to default phone/VoIP app
              />
            )}
            {email && (
              <ContactRow
                icon={Mail}
                label="Email"
                value={email}
                href={`mailto:${email}`}
                // mailto: opens native mail client on both mobile and desktop
              />
            )}
          </div>
        </div>
      )}

      {/* ── Location ── */}
      <div className="mb-5">
        <Label>Location</Label>
        <div className="flex items-center gap-3 p-3 rounded-xl bg-card border border-[var(--border)]">
          <div className="w-9 h-9 rounded-xl bg-[var(--primary)]/10 flex items-center justify-center shrink-0">
            <Navigation className="w-4 h-4 text-[var(--primary)]" />
          </div>
          <div>
            <p className="text-xs font-mono font-medium text-theme tracking-wide">
              {hotel.location?.latitude}°N,&nbsp;{hotel.location?.longitude}°E
            </p>
            <p className="text-[10px] text-muted mt-0.5">
              Mansehra District · KPK, Pakistan
            </p>
          </div>
        </div>
      </div>

      {/* ── Amenities ── */}
      {amenities.length > 0 && (
        <div className="mb-5">
          <Label>Amenities</Label>
          <div className="flex flex-wrap gap-1.5">
            {amenities.map((a, i) => (
              <AmenityPill key={i} name={a.name ?? a} />
            ))}
          </div>
        </div>
      )}

      {/* ── Gallery ── */}
      {imgs.length > 0 && (
        <div className="mb-5">
          <Label>Gallery ({imgs.length})</Label>
          <div className="grid grid-cols-3 gap-1.5">
            {imgs.map((img, i) => (
              <div
                key={img.id ?? i}
                className={cn(
                  "overflow-hidden rounded-xl bg-[var(--border)]",
                  i === 0 && imgs.length >= 2
                    ? "col-span-2 row-span-2 aspect-square"
                    : "aspect-square",
                )}
              >
                <img
                  src={img.url}
                  alt={img.caption || `Photo ${i + 1}`}
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                  loading="lazy"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Reviews placeholder ── */}
      <div className="border-t border-[var(--border)] pt-5">
        <Label>Reviews</Label>
        <div className="flex flex-col items-center py-8 gap-2 rounded-xl border border-dashed border-[var(--border)]">
          <Star className="w-7 h-7 text-muted/20" />
          <p className="text-xs text-muted">Reviews coming soon</p>
        </div>
      </div>
    </div>
  );
}
