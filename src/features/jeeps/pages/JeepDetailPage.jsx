// src/features/jeeps/pages/JeepDetailPage.jsx
import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  MapPin,
  Eye,
  Star,
  Phone,
  Heart,
  ImageIcon,
  ChevronRight,
  Users,
  Car,
  Hash,
  User,
  CheckCircle,
  Navigation,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import {
  useGetJeepByIdQuery,
  useSaveJeepMutation,
  useUnsaveJeepMutation,
} from "@/store/api/jeepsApi";
import { toast } from "sonner";

function SectionLabel({ children }) {
  return (
    <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted mb-2">
      {children}
    </p>
  );
}

function InfoRow({ icon: Icon, label, value, className }) {
  if (!value) return null;
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <Icon className="w-3.5 h-3.5 text-muted shrink-0" />
      <span className="text-xs text-muted">{label}:</span>
      <span className="text-xs font-medium text-theme">{value}</span>
    </div>
  );
}

// Driver phone — tappable tel: link
function DriverContactCard({ driver }) {
  if (!driver) return null;
  return (
    <a
      href={`tel:${driver.phone}`}
      className="flex items-center gap-3 px-3 py-3 rounded-xl border border-[var(--border)] bg-card hover:border-[var(--primary)]/50 hover:bg-[var(--primary)]/5 transition-all group"
      onClick={(e) => e.stopPropagation()}
    >
      {/* Avatar */}
      <div className="w-10 h-10 rounded-full bg-[var(--primary)]/10 flex items-center justify-center shrink-0">
        <User className="w-5 h-5 text-[var(--primary)]" />
      </div>

      <div className="flex-1 min-w-0">
        <p className="text-[10px] text-muted uppercase tracking-wide">Driver</p>
        <p className="text-sm font-semibold text-theme truncate">
          {driver.name}
        </p>
        {driver.phone && (
          <p className="text-xs text-[var(--primary)] font-medium">
            {driver.phone}
          </p>
        )}
      </div>

      {/* Call CTA */}
      <div className="flex flex-col items-center gap-0.5 shrink-0">
        <div className="w-9 h-9 rounded-xl bg-emerald-500 flex items-center justify-center group-hover:bg-emerald-600 transition-colors">
          <Phone className="w-4 h-4 text-white" />
        </div>
        <span className="text-[10px] text-muted">Call</span>
      </div>
    </a>
  );
}

export default function JeepDetailPage() {
  const { jeepId } = useParams();
  const navigate = useNavigate();

  const { data, isLoading, isError } = useGetJeepByIdQuery(jeepId);
  const jeep = data?.data;

  // Optimistic save state
  const [isSavedOptimistic, setIsSavedOptimistic] = useState(null);
  useEffect(() => {
    if (jeep?.isSaved !== undefined) setIsSavedOptimistic(jeep.isSaved);
  }, [jeep?.isSaved]);
  const isSaved = isSavedOptimistic ?? jeep?.isSaved ?? false;

  const [saveJeep] = useSaveJeepMutation();
  const [unsaveJeep] = useUnsaveJeepMutation();

  const handleSaveToggle = async () => {
    if (isSaved) {
      setIsSavedOptimistic(false);
      try {
        await unsaveJeep(jeepId).unwrap();
        toast.success("Removed from saved");
      } catch {
        setIsSavedOptimistic(true);
        toast.error("Failed");
      }
    } else {
      setIsSavedOptimistic(true);
      try {
        await saveJeep(jeepId).unwrap();
        toast.success("Saved!");
      } catch {
        setIsSavedOptimistic(false);
        toast.error("Failed to save");
      }
    }
  };

  if (isLoading)
    return (
      <div className="max-w-xl mx-auto pb-10 space-y-4">
        <Skeleton className="h-8 w-32" />
        <Skeleton className="h-52 w-full rounded-2xl" />
        <Skeleton className="h-6 w-2/3" />
        <div className="space-y-2">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-10 w-full rounded-xl" />
          ))}
        </div>
      </div>
    );

  if (isError || !jeep)
    return (
      <div className="text-center py-20 text-muted">
        <p className="text-sm">Jeep not found.</p>
        <button
          onClick={() => navigate(-1)}
          className="mt-2 text-xs text-[var(--primary)] hover:underline"
        >
          Go back
        </button>
      </div>
    );

  const isActive = jeep.availability?.isActive ?? true;
  const isAvailable = jeep.availability?.isAvailable ?? true;

  return (
    <div className="max-w-xl mx-auto pb-12">
      {/* ── Back ── */}
      <button
        onClick={() => navigate(-1)}
        className="group flex items-center gap-1.5 text-xs text-muted hover:text-theme transition-colors mb-4"
      >
        <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
        Back
      </button>

      {/* ── Hero image ── */}
      <div className="relative h-52 sm:h-64 rounded-2xl overflow-hidden bg-[var(--border)] mb-5">
        {jeep.mainImage ? (
          <img
            src={jeep.mainImage}
            alt={jeep.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <ImageIcon className="w-16 h-16 text-muted/30" />
          </div>
        )}
        {/* Status badge */}
        <div className="absolute top-3 left-3">
          <span
            className={cn(
              "px-2.5 py-1 rounded-full text-xs font-semibold",
              !isActive
                ? "bg-black/70 text-white"
                : !isAvailable
                  ? "bg-amber-500/90 text-white"
                  : "bg-emerald-500/90 text-white",
            )}
          >
            {!isActive ? "Inactive" : !isAvailable ? "Booked" : "Available"}
          </span>
        </div>
        {/* Save */}
        <button
          onClick={handleSaveToggle}
          className={cn(
            "absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center transition-all shadow-md",
            isSaved
              ? "bg-red-500 text-white"
              : "bg-white/90 text-muted hover:text-red-500",
          )}
        >
          <Heart className={cn("w-4 h-4", isSaved && "fill-current")} />
        </button>
      </div>

      {/* ── Name & meta ── */}
      <h1 className="text-xl font-heading font-bold text-theme mb-1">
        {jeep.name}
      </h1>
      <div className="flex items-center gap-3 flex-wrap mb-4">
        <span className="flex items-center gap-1 text-xs text-muted">
          <MapPin className="w-3.5 h-3.5" />
          {jeep.region}
        </span>
        {jeep.vehicle?.vehicleType && (
          <span className="flex items-center gap-1 text-xs text-muted">
            <Car className="w-3.5 h-3.5" />
            {jeep.vehicle.vehicleType}
          </span>
        )}
        <span className="flex items-center gap-1 text-xs text-muted">
          <Users className="w-3.5 h-3.5" />
          {jeep.vehicle?.capacity} seats
        </span>
        {jeep.stats?.viewCount > 0 && (
          <span className="flex items-center gap-1 text-xs text-muted">
            <Eye className="w-3.5 h-3.5" />
            {jeep.stats.viewCount} views
          </span>
        )}
        {jeep.stats?.averageRating > 0 && (
          <span className="flex items-center gap-1 text-xs text-amber-500 font-semibold">
            <Star className="w-3.5 h-3.5 fill-amber-400" />
            {jeep.stats.averageRating.toFixed(1)}
          </span>
        )}
      </div>

      {/* ── Vehicle details ── */}
      <div className="p-3 rounded-xl border border-[var(--border)] bg-card mb-4 space-y-2">
        <SectionLabel>Vehicle Details</SectionLabel>
        <InfoRow
          icon={Hash}
          label="Jeep Number"
          value={jeep.vehicle?.jeepNumber}
        />
        <InfoRow icon={Car} label="Type" value={jeep.vehicle?.vehicleType} />
        <InfoRow
          icon={Users}
          label="Seats"
          value={
            jeep.vehicle?.capacity
              ? `${jeep.vehicle.capacity} passengers`
              : null
          }
        />
      </div>

      {/* ── Description ── */}
      {jeep.description && (
        <div className="mb-4">
          <SectionLabel>About</SectionLabel>
          <p className="text-sm text-muted leading-relaxed">
            {jeep.description}
          </p>
        </div>
      )}

      {/* ── Driver contact ── */}
      <div className="mb-4">
        <SectionLabel>Contact Driver for Booking</SectionLabel>
        <DriverContactCard driver={jeep.driver} />
        <p className="text-[10px] text-muted mt-1.5 pl-1">
          Tap to call · Bookings are made directly with the driver
        </p>
      </div>

      {/* Reviews placeholder */}
      <div className="pt-4 border-t border-[var(--border)]">
        <SectionLabel>Reviews</SectionLabel>
        <p className="text-sm text-muted">Reviews coming soon.</p>
      </div>
    </div>
  );
}
