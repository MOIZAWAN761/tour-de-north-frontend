//

// src/features/places/pages/PlaceDetailPage.jsx
import { useParams, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import {
  ArrowLeft,
  Truck,
  MapPin,
  Eye,
  Star,
  Navigation,
  Hotel,
  Car,
  Map,
  ImageIcon,
  CheckCircle2,
  AlertTriangle,
  Heart,
  ChevronRight,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import {
  useGetPlaceByIdQuery,
  useSavePlaceMutation,
  useUnsavePlaceMutation,
} from "@/store/api/placesApi";
import { toast } from "sonner";

// ── Safety config ─────────────────────────────────────────────────────────────
const SAFETY = {
  safe: {
    Icon: CheckCircle2,
    pill: "bg-emerald-500",
    cardBg: "bg-emerald-50 border-emerald-200",
    iconBg: "bg-emerald-100",
    iconColor: "text-emerald-600",
    titleColor: "text-emerald-900",
    msgColor: "text-emerald-700",
    label: "Safe for Tourists",
  },
  caution: {
    Icon: AlertTriangle,
    pill: "bg-amber-500",
    cardBg: "bg-amber-50 border-amber-200",
    iconBg: "bg-amber-100",
    iconColor: "text-amber-600",
    titleColor: "text-amber-900",
    msgColor: "text-amber-700",
    label: "Caution Advised",
  },
  danger: {
    Icon: AlertTriangle,
    pill: "bg-red-500",
    cardBg: "bg-red-50 border-red-200",
    iconBg: "bg-red-100",
    iconColor: "text-red-600",
    titleColor: "text-red-900",
    msgColor: "text-red-700",
    label: "Danger — Do Not Visit",
  },
};

function Label({ children }) {
  return (
    <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted mb-2">
      {children}
    </p>
  );
}

function ServiceRow({ icon: Icon, title, subtitle }) {
  return (
    <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl border border-[var(--border)] bg-card opacity-50 cursor-not-allowed select-none">
      <div className="w-8 h-8 rounded-lg bg-[var(--border)] flex items-center justify-center shrink-0">
        <Icon className="w-4 h-4 text-muted" />
      </div>
      <div className="flex-1">
        <p className="text-xs font-medium text-theme leading-tight">{title}</p>
        <p className="text-[10px] text-muted">{subtitle}</p>
      </div>
      <ChevronRight className="w-3.5 h-3.5 text-muted shrink-0" />
    </div>
  );
}

export default function PlaceDetailPage() {
  const { placeId } = useParams();
  const navigate = useNavigate();

  const { data, isLoading, isError } = useGetPlaceByIdQuery(placeId);
  const place = data?.data;

  // ── Optimistic save state ─────────────────────────────────────────────────
  // BUG FIX 1 — Detail page save always showed "Place saved":
  // `place.isSaved` comes from the RTK Query cache. After calling savePlace(),
  // the mutation fires and the tag invalidation triggers a refetch of
  // getPlaceByIdQuery. But between the moment the mutation resolves and the
  // refetch completes, the component re-renders with the OLD cached data where
  // isSaved is still false. If the user taps again during this window, handleSave
  // runs the "save" path again. Also the button state flickers.
  //
  // Fix: maintain a LOCAL optimistic isSaved state. Sync it when server data
  // arrives. Flip it immediately on button press (before API call). This makes
  // the UI feel instant and prevents double-save.
  const [isSavedOptimistic, setIsSavedOptimistic] = useState(null);

  // Sync local state whenever the server data changes
  useEffect(() => {
    if (place?.isSaved !== undefined) {
      setIsSavedOptimistic(place.isSaved);
    }
  }, [place?.isSaved]);

  // Resolved value: use local optimistic state if set, fallback to server value
  const isSaved = isSavedOptimistic ?? place?.isSaved ?? false;

  const [savePlace, { isLoading: isSaving }] = useSavePlaceMutation();
  const [unsavePlace, { isLoading: isUnsaving }] = useUnsavePlaceMutation();

  const handleSave = async () => {
    if (!place || isSaving || isUnsaving) return;

    // Flip optimistically BEFORE the API call
    const newSaved = !isSaved;
    setIsSavedOptimistic(newSaved);

    try {
      if (isSaved) {
        await unsavePlace(place.id).unwrap();
        toast.success("Removed from saved places");
      } else {
        await savePlace(place.id).unwrap();
        toast.success("Place saved ♥");
      }
      // On success: server will refetch and sync isSavedOptimistic via useEffect
    } catch {
      // On failure: revert the optimistic flip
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
        <div className="flex gap-2">
          <Skeleton className="h-6 w-20 rounded-full" />
          <Skeleton className="h-6 w-16 rounded-full" />
        </div>
        <Skeleton className="h-16 w-full rounded-xl" />
        <Skeleton className="h-3 w-10" />
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-3 w-14" />
        <Skeleton className="h-14 w-full rounded-xl" />
        <div className="grid grid-cols-3 gap-1.5">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="aspect-square rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  if (isError || !place) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-3">
        <MapPin className="w-10 h-10 text-muted/20" />
        <p className="text-sm text-muted font-medium">Place not found</p>
        <button
          onClick={() => navigate(-1)}
          className="text-xs text-[var(--primary)] hover:underline"
        >
          Go back
        </button>
      </div>
    );
  }

  const s = SAFETY[place.safety?.status] ?? SAFETY.safe;
  const SI = s.Icon;
  const imgs = (place.additionalImages ?? []).filter((i) => i.url);

  return (
    <div className="max-w-xl mx-auto pb-10">
      {/* ── Back ── */}
      <button
        onClick={() => navigate(-1)}
        className="group flex items-center gap-1.5 text-xs text-muted hover:text-theme transition-colors mb-4"
      >
        <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
        Back to Places
      </button>

      {/* ── Hero ── */}
      <div className="relative w-full aspect-video max-h-64 rounded-2xl overflow-hidden bg-[var(--border)] mb-4">
        {place.mainImage ? (
          <img
            src={place.mainImage}
            alt={place.name}
            className="absolute inset-0 w-full h-full object-cover"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <ImageIcon className="w-12 h-12 text-muted/20" />
          </div>
        )}

        <div className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-black/75 to-transparent pointer-events-none" />

        {/* Save button — uses optimistic isSaved */}
        <button
          onClick={handleSave}
          disabled={isSaving || isUnsaving}
          aria-label={isSaved ? "Remove from saved" : "Save place"}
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

        <div className="absolute bottom-0 inset-x-0 px-4 pb-3 flex flex-col gap-1 pointer-events-none">
          <div className="flex gap-2">
            <span
              className={cn(
                "px-2 py-0.5 rounded-full text-[11px] font-bold text-white",
                s.pill,
              )}
            >
              {(place.safety?.status ?? "safe").toUpperCase()}
            </span>
            {!place.isActive && (
              <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-black/80 text-white">
                INACTIVE
              </span>
            )}
          </div>
          <h1 className="text-white font-bold text-base sm:text-lg leading-tight drop-shadow line-clamp-2">
            {place.name}
          </h1>
        </div>
      </div>

      {/* ── Meta chips ── */}
      <div className="flex items-center gap-2 flex-wrap mb-5">
        <span className="inline-flex items-center gap-1 text-xs text-muted bg-card border border-[var(--border)] rounded-full px-2.5 py-1 font-medium">
          <MapPin className="w-3 h-3 text-[var(--primary)]" />
          {place.region}
        </span>
        {place.type && (
          <Badge
            variant="secondary"
            className="text-[11px] capitalize rounded-full px-2.5 h-[26px] font-normal"
          >
            {place.type}
          </Badge>
        )}
        {place.stats?.viewCount > 0 && (
          <span className="inline-flex items-center gap-1 text-xs text-muted">
            <Eye className="w-3 h-3" />
            {place.stats.viewCount.toLocaleString()}
          </span>
        )}
        {place.stats?.averageRating > 0 && (
          <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-500">
            <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
            {place.stats.averageRating.toFixed(1)}
            <span className="text-muted font-normal text-[11px]">
              ({place.stats.reviewCount})
            </span>
          </span>
        )}
      </div>

      {/* ── Safety card ── */}
      <div className={cn("rounded-xl border p-3.5 flex gap-3 mb-5", s.cardBg)}>
        <div
          className={cn(
            "w-9 h-9 rounded-xl flex items-center justify-center shrink-0",
            s.iconBg,
          )}
        >
          <SI className={cn("w-4 h-4", s.iconColor)} />
        </div>
        <div className="flex-1 min-w-0">
          <p
            className={cn("text-sm font-semibold leading-tight", s.titleColor)}
          >
            {s.label}
          </p>
          {place.safety?.message ? (
            <p className={cn("text-xs mt-1 leading-relaxed", s.msgColor)}>
              {place.safety.message}
            </p>
          ) : (
            <p className={cn("text-xs mt-0.5 italic opacity-50", s.msgColor)}>
              No additional safety notes.
            </p>
          )}
        </div>
      </div>

      {/* ── About ── */}
      {place.description && (
        <div className="mb-5">
          <Label>About</Label>
          <p className="text-sm text-muted leading-relaxed">
            {place.description}
          </p>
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
              {place.location?.latitude}°N,&nbsp;{place.location?.longitude}°E
            </p>
            <p className="text-[10px] text-muted mt-0.5">
              Mansehra District · KPK, Pakistan
            </p>
          </div>
        </div>
      </div>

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

      {/* ── Nearby services ── */}
      <div className="mb-5">
        <Label>Nearby Services</Label>
        <div className="flex flex-col gap-2">
          <button
            onClick={() =>
              navigate(`/home/places/${place.id}/hotels`, {
                state: { placeName: place.name }, // passed to NearbyHotelsPage header
              })
            }
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl border border-[var(--border)]
             bg-card hover:border-[var(--primary)]/50 hover:bg-[var(--primary)]/5
             transition-all group w-full text-left cursor-pointer"
          >
            <div
              className="w-8 h-8 rounded-lg bg-[var(--primary)]/10 flex items-center justify-center shrink-0
                  group-hover:bg-[var(--primary)]/20 transition-colors"
            >
              <Hotel className="w-4 h-4 text-[var(--primary)]" />
            </div>
            <div className="flex-1">
              <p className="text-xs font-medium text-theme leading-tight">
                Hotels Nearby
              </p>
              <p className="text-[10px] text-muted">
                Find accommodation near this place
              </p>
            </div>
            <ChevronRight className="w-3.5 h-3.5 text-muted group-hover:text-[var(--primary)] transition-colors shrink-0" />
          </button>

          {/* jeeps  */}
          <button
            onClick={() =>
              navigate(`/home/places/${place.id}/jeeps`, {
                state: { placeName: place.name, region: place.region }, // passed to NearbyHotelsPage header
              })
            }
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl border border-[var(--border)]
             bg-card hover:border-[var(--primary)]/50 hover:bg-[var(--primary)]/5
             transition-all group w-full text-left cursor-pointer"
          >
            <div
              className="w-8 h-8 rounded-lg bg-[var(--primary)]/10 flex items-center justify-center shrink-0
                  group-hover:bg-[var(--primary)]/20 transition-colors"
            >
              <Car className="w-4 h-4 text-[var(--primary)]" />
            </div>
            <div className="flex-1">
              <p className="text-xs font-medium text-theme leading-tight">
                Jeeps Nearby
              </p>
              <p className="text-[10px] text-muted">
                Find Jeeps near this place
              </p>
            </div>
            <ChevronRight className="w-3.5 h-3.5 text-muted group-hover:text-[var(--primary)] transition-colors shrink-0" />
          </button>
          {/* <ServiceRow
            icon={Car}
            title="Jeep Rentals"
            subtitle="Book a 4×4 ride"
          /> */}
          <ServiceRow
            icon={Map}
            title="Navigate to Place"
            subtitle="Open in maps"
          />
        </div>
      </div>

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
