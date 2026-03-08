// src/features/jeeps/pages/NearbyJeepsPage.jsx
// Opened when user taps "Jeeps" button on a place detail page.
// URL: /home/places/:placeId/jeeps
// The place's region is passed via location.state.region (e.g. "Naran")
// so we use GET /jeep/region/:region
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { ArrowLeft, MapPin, Loader2, Truck } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { useGetJeepsByRegionQuery } from "@/store/api/jeepsApi";
import JeepCard, { JeepListItem } from "../components/JeepCard";
import {
  useSaveJeepMutation,
  useUnsaveJeepMutation,
} from "@/store/api/jeepsApi";
import { toast } from "sonner";

export default function NearbyJeepsPage() {
  const { placeId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  // Receive place info from navigate state
  const placeName = location.state?.placeName ?? "this place";
  const region = location.state?.region ?? ""; // e.g. "Naran"

  const { data, isLoading, isError } = useGetJeepsByRegionQuery(region, {
    skip: !region,
  });
  const jeeps = data?.data ?? [];

  const [saveJeep] = useSaveJeepMutation();
  const [unsaveJeep] = useUnsaveJeepMutation();

  const handleSave = async (jeepId) => {
    try {
      await saveJeep(jeepId).unwrap();
      toast.success("Saved!");
    } catch {
      toast.error("Failed");
    }
  };
  const handleUnsave = async (jeepId) => {
    try {
      await unsaveJeep(jeepId).unwrap();
      toast.success("Removed");
    } catch {
      toast.error("Failed");
    }
  };

  return (
    <div className="max-w-xl mx-auto pb-10">
      {/* ── Back ── */}
      <button
        onClick={() => navigate(-1)}
        className="group flex items-center gap-1.5 text-xs text-muted hover:text-theme transition-colors mb-4"
      >
        <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
        Back to Place
      </button>

      {/* ── Header ── */}
      <div className="mb-5">
        <div className="flex items-center gap-2 mb-1">
          <div className="w-7 h-7 rounded-lg bg-[var(--primary)]/10 flex items-center justify-center shrink-0">
            <Truck className="w-3.5 h-3.5 text-[var(--primary)]" />
          </div>
          <h1 className="text-lg font-heading font-bold text-theme">
            Jeeps Near {placeName}
          </h1>
        </div>
        {region && (
          <div className="flex items-center gap-1 pl-9">
            <MapPin className="w-3 h-3 text-muted" />
            <p className="text-xs text-muted">{region} region</p>
          </div>
        )}
      </div>

      {/* No region state */}
      {!region && !isLoading && (
        <div className="text-center py-16">
          <Truck className="w-12 h-12 text-muted/30 mx-auto mb-2" />
          <p className="text-sm text-muted">
            Region information not available.
          </p>
        </div>
      )}

      {/* Loading */}
      {isLoading && (
        <div className="space-y-2">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-20 w-full rounded-xl" />
          ))}
        </div>
      )}

      {/* Error */}
      {isError && (
        <p className="text-center text-muted py-12 text-sm">
          Failed to load jeeps.
        </p>
      )}

      {/* Results */}
      {!isLoading && !isError && jeeps.length === 0 && region && (
        <div className="text-center py-16">
          <Truck className="w-12 h-12 text-muted/30 mx-auto mb-3" />
          <p className="text-sm text-muted font-medium">
            No jeeps available in {region}
          </p>
          <p className="text-xs text-muted mt-1">
            Check back later or browse all jeeps.
          </p>
          <button
            onClick={() => navigate("/home/jeeps")}
            className="mt-3 text-xs text-[var(--primary)] hover:underline"
          >
            Browse all jeeps →
          </button>
        </div>
      )}

      {!isLoading && !isError && jeeps.length > 0 && (
        <>
          <p className="text-xs text-muted mb-3">
            {jeeps.length} jeep{jeeps.length !== 1 ? "s" : ""} available in{" "}
            {region}
          </p>
          <div className="space-y-2">
            {jeeps.map((jeep) => (
              <JeepListItem
                key={jeep.id}
                jeep={jeep}
                onClick={(id) => navigate(`/home/jeeps/${id}`)}
                onSave={handleSave}
                onUnsave={handleUnsave}
                showSave
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
