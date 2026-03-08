// src/features/places/pages/AdminPlaceDetailPage.jsx
import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import {
  ArrowLeft, Edit, Trash2, Shield, ToggleLeft, ToggleRight,
  ChevronDown, ChevronUp, MapPin, Eye, Star, History,
  AlertTriangle, CheckCircle2, ImageIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { usePermissions } from "@/hooks/usePermissions";
import {
  useGetAdminPlaceByIdQuery,
  useUpdatePlaceMutation,
  useDeletePlaceMutation,
  useUpdateSafetyStatusMutation,
  useUpdateActiveStatusMutation,
  useAddPlaceImageMutation,
  useDeletePlaceImageMutation,
} from "@/store/api/placesApi";
import { FadeSlideIn, StaggerContainer, StaggerItem } from "@/styles/animations/PageTransition";
import PlaceFormSheet from "../../components/admin/Placeformsheet";
import SafetyStatusDialog from "../../components/admin/Safetystatusdialog";
import DeleteConfirmDialog from "../../components/admin/DeleteConfirmDialog";
import PlaceImagesPanel from "../../components/admin/PlaceImagesPanel";
import AuditLogPanel from "../../components/admin/AuditLogPanel";

// ── Safety status visual config ──────────────────────────────────────────────
const SAFETY_CONFIG = {
  safe:    { icon: CheckCircle2,  bg: "bg-green-50",  border: "border-green-200", text: "text-green-700",  label: "Safe for Tourists"      },
  caution: { icon: AlertTriangle, bg: "bg-amber-50",  border: "border-amber-200", text: "text-amber-700",  label: "Caution Advised"         },
  danger:  { icon: AlertTriangle, bg: "bg-red-50",    border: "border-red-200",   text: "text-red-700",    label: "Danger — Avoid"          },
};

export default function AdminPlaceDetailPage() {
  const { placeId } = useParams();
  const navigate    = useNavigate();
  const { canEdit, canDelete, canChangeSafety } = usePermissions();

  const { data, isLoading, isError } = useGetAdminPlaceByIdQuery(placeId);
  const place = data?.data;

  const [updatePlace,  { isLoading: isUpdating        }] = useUpdatePlaceMutation();
  const [deletePlace,  { isLoading: isDeleting        }] = useDeletePlaceMutation();
  const [updateSafety, { isLoading: isUpdatingSafety  }] = useUpdateSafetyStatusMutation();
  const [updateActive, { isLoading: isUpdatingActive  }] = useUpdateActiveStatusMutation();
  const [addImage,     { isLoading: isAddingImage     }] = useAddPlaceImageMutation();
  const [deleteImage,  { isLoading: isDeletingImage   }] = useDeletePlaceImageMutation();

  const [showEditSheet,   setShowEditSheet]   = useState(false);
  const [showSafetyDialog, setShowSafetyDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showAudit,       setShowAudit]       = useState(false);
  const [deletingImageId, setDeletingImageId] = useState(null);

  if (isLoading) return <LoadingSkeleton />;
  if (isError || !place) {
    return (
      <div className="text-center py-16">
        <p className="text-muted text-sm">Place not found.</p>
        <Button variant="outline" size="sm" className="mt-3" onClick={() => navigate(-1)}>Go back</Button>
      </div>
    );
  }

  // ── handlers ────────────────────────────────────────────────────────────────
  const handleEditSubmit = async (formData) => {
    try {
      await updatePlace({ placeId: place.id, formData }).unwrap();
      toast.success("Place updated");
      setShowEditSheet(false);
    } catch (err) {
      toast.error(err?.data?.message || "Failed to update place");
    }
  };

  const handleDelete = async () => {
    try {
      await deletePlace(place.id).unwrap();
      toast.success("Place deleted");
      navigate(-1);
    } catch {
      toast.error("Failed to delete place");
    }
  };

  const handleSafetySubmit = async (data) => {
    try {
      await updateSafety({ placeId: place.id, ...data }).unwrap();
      toast.success("Safety status updated");
      setShowSafetyDialog(false);
    } catch {
      toast.error("Failed to update safety");
    }
  };

  const handleToggleActive = async () => {
    try {
      await updateActive({ placeId: place.id, isActive: !place.isActive }).unwrap();
      toast.success(place.isActive ? "Place deactivated" : "Place activated");
    } catch {
      toast.error("Failed to update status");
    }
  };

  const handleAddImage = async (formData) => {
    try {
      await addImage({ placeId: place.id, formData }).unwrap();
      toast.success("Image added");
    } catch {
      toast.error("Failed to add image");
    }
  };

  const handleDeleteImage = async (imageId) => {
    setDeletingImageId(imageId);
    try {
      await deleteImage({ placeId: place.id, imageId }).unwrap();
      toast.success("Image deleted");
    } catch {
      toast.error("Failed to delete image");
    } finally {
      setDeletingImageId(null);
    }
  };

  const safetyConfig = SAFETY_CONFIG[place.safety?.status] ?? SAFETY_CONFIG.safe;
  const SafetyIcon   = safetyConfig.icon;

  return (
    <div className="max-w-3xl mx-auto space-y-5 pb-10">
      {/* ── Top bar: back + action buttons ── */}
      <FadeSlideIn>
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-1.5 text-sm text-muted hover:text-theme transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </button>

          <div className="flex items-center gap-2 flex-wrap">
            {/* Quick safety update */}
            {canChangeSafety && (
              <Button
                variant="outline" size="sm"
                className="gap-1.5 border-[var(--border)] text-theme h-8 text-xs"
                onClick={() => setShowSafetyDialog(true)}
              >
                <Shield className="w-3.5 h-3.5" />
                Safety
              </Button>
            )}

            {canEdit && (
              <>
                <Button
                  variant="outline" size="sm"
                  className="gap-1.5 border-[var(--border)] text-theme h-8 text-xs"
                  onClick={() => setShowEditSheet(true)}
                >
                  <Edit className="w-3.5 h-3.5" />
                  Edit
                </Button>

                <Button
                  variant="outline" size="sm"
                  className={cn(
                    "gap-1.5 border-[var(--border)] h-8 text-xs",
                    place.isActive ? "text-amber-600 hover:bg-amber-50" : "text-green-600 hover:bg-green-50"
                  )}
                  onClick={handleToggleActive}
                  disabled={isUpdatingActive}
                >
                  {place.isActive
                    ? <><ToggleRight className="w-3.5 h-3.5" /> Deactivate</>
                    : <><ToggleLeft  className="w-3.5 h-3.5" /> Activate</>}
                </Button>
              </>
            )}

            {canDelete && (
              <Button
                variant="outline" size="sm"
                className="gap-1.5 border-red-200 text-red-500 hover:bg-red-50 h-8 text-xs"
                onClick={() => setShowDeleteDialog(true)}
              >
                <Trash2 className="w-3.5 h-3.5" />
                Delete
              </Button>
            )}
          </div>
        </div>
      </FadeSlideIn>

      {/* ── Hero image ── */}
      <FadeSlideIn delay={0.04}>
        <div className="relative h-52 sm:h-64 rounded-2xl overflow-hidden bg-[var(--border)]">
          {place.mainImage ? (
            <img src={place.mainImage} alt={place.name} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <ImageIcon className="w-12 h-12 text-muted/30" />
            </div>
          )}

          {/* Status badges over image */}
          <div className="absolute bottom-3 left-3 flex items-center gap-2">
            <span className={cn(
              "px-2 py-0.5 rounded-full text-xs font-semibold",
              place.safety?.status === "safe"    && "bg-green-500 text-white",
              place.safety?.status === "caution" && "bg-amber-500 text-white",
              place.safety?.status === "danger"  && "bg-red-500   text-white",
            )}>
              {place.safety?.status ?? "safe"}
            </span>
            {!place.isActive && (
              <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-black/70 text-white">
                Inactive
              </span>
            )}
          </div>
        </div>
      </FadeSlideIn>

      {/* ── Main content ── */}
      <StaggerContainer>

        {/* Name + meta */}
        <StaggerItem>
          <div className="space-y-2">
            <h1 className="text-xl font-heading font-bold text-theme leading-tight">{place.name}</h1>

            <div className="flex items-center gap-2 flex-wrap">
              <span className="flex items-center gap-1 text-xs text-muted">
                <MapPin className="w-3.5 h-3.5" />
                {place.region}
              </span>
              {place.type && (
                <Badge variant="secondary" className="text-[11px] capitalize">{place.type}</Badge>
              )}
              {place.stats?.viewCount > 0 && (
                <span className="flex items-center gap-1 text-xs text-muted">
                  <Eye className="w-3 h-3" />
                  {place.stats.viewCount.toLocaleString()} views
                </span>
              )}
              {place.stats?.averageRating > 0 && (
                <span className="flex items-center gap-1 text-xs text-muted">
                  <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                  {place.stats.averageRating.toFixed(1)}
                </span>
              )}
            </div>

            {/* Description */}
            {place.description && (
              <p className="text-sm text-muted leading-relaxed">{place.description}</p>
            )}

            {/* GPS */}
            <div className="inline-flex items-center gap-1.5 text-xs text-muted font-mono bg-[var(--border)]/60 rounded-lg px-2.5 py-1.5">
              <MapPin className="w-3 h-3 text-[var(--primary)]" />
              {place.location?.latitude}, {place.location?.longitude}
            </div>
          </div>
        </StaggerItem>

        {/* ── Safety panel ── */}
        <StaggerItem>
          <div className={cn(
            "rounded-xl border p-4",
            safetyConfig.bg, safetyConfig.border
          )}>
            <div className="flex items-start gap-3">
              <SafetyIcon className={cn("w-5 h-5 mt-0.5 flex-shrink-0", safetyConfig.text)} />
              <div className="flex-1 min-w-0">
                <p className={cn("text-sm font-semibold", safetyConfig.text)}>
                  {safetyConfig.label}
                </p>
                {place.safety?.message ? (
                  <p className={cn("text-sm mt-1 leading-relaxed", safetyConfig.text, "opacity-90")}>
                    {place.safety.message}
                  </p>
                ) : (
                  <p className={cn("text-xs mt-0.5 opacity-60", safetyConfig.text)}>
                    No safety message set.
                  </p>
                )}
              </div>
              {canChangeSafety && (
                <Button
                  size="sm"
                  variant="outline"
                  className={cn("h-7 text-xs shrink-0 border-current", safetyConfig.text)}
                  onClick={() => setShowSafetyDialog(true)}
                >
                  Update
                </Button>
              )}
            </div>
          </div>
        </StaggerItem>

        {/* ── Additional images ── */}
        {canEdit && (
          <StaggerItem>
            <div className="border border-[var(--border)] rounded-xl p-4">
              <PlaceImagesPanel
                images={place.additionalImages || []}
                onAddImage={handleAddImage}
                onDeleteImage={handleDeleteImage}
                isAddingImage={isAddingImage}
                isDeletingImage={isDeletingImage}
                deletingImageId={deletingImageId}
              />
            </div>
          </StaggerItem>
        )}

        {/* ── Audit log collapsible ── */}
        {canEdit && (
          <StaggerItem>
            <div className="border border-[var(--border)] rounded-xl overflow-hidden">
              <button
                onClick={() => setShowAudit((v) => !v)}
                className="w-full flex items-center justify-between px-4 py-3 text-sm font-medium text-theme hover:bg-[var(--border)]/30 transition-colors"
              >
                <span className="flex items-center gap-2">
                  <History className="w-4 h-4 text-muted" />
                  Audit History
                </span>
                {showAudit ? <ChevronUp className="w-4 h-4 text-muted" /> : <ChevronDown className="w-4 h-4 text-muted" />}
              </button>
              {showAudit && (
                <div className="px-4 pb-4 pt-1 border-t border-[var(--border)]">
                  <AuditLogPanel placeId={place.id} />
                </div>
              )}
            </div>
          </StaggerItem>
        )}

      </StaggerContainer>

      {/* ── Sheets & Dialogs ── */}
      {canEdit && (
        <PlaceFormSheet
          open={showEditSheet}
          onOpenChange={setShowEditSheet}
          onSubmit={handleEditSubmit}
          isLoading={isUpdating}
          editData={place}
        />
      )}

      {canChangeSafety && (
        <SafetyStatusDialog
          open={showSafetyDialog}
          onOpenChange={setShowSafetyDialog}
          onSubmit={handleSafetySubmit}
          isLoading={isUpdatingSafety}
          placeName={place.name}
          currentStatus={place.safety?.status}
          currentMessage={place.safety?.message}
        />
      )}

      {canDelete && (
        <DeleteConfirmDialog
          open={showDeleteDialog}
          onOpenChange={setShowDeleteDialog}
          onConfirm={handleDelete}
          isLoading={isDeleting}
          itemName={place.name}
        />
      )}
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div className="flex items-center justify-between">
        <Skeleton className="h-7 w-20" />
        <div className="flex gap-2">
          {[1,2,3].map(i => <Skeleton key={i} className="h-8 w-20" />)}
        </div>
      </div>
      <Skeleton className="h-56 w-full rounded-2xl" />
      <Skeleton className="h-7 w-1/2" />
      <Skeleton className="h-4 w-1/3" />
      <Skeleton className="h-24 w-full rounded-xl" />
    </div>
  );
}