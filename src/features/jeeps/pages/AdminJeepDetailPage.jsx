// src/features/jeeps/pages/AdminJeepDetailPage.jsx
import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import {
  ArrowLeft,
  Edit,
  Trash2,
  ToggleLeft,
  ToggleRight,
  History,
  MapPin,
  Eye,
  Star,
  User,
  Phone,
  Car,
  Hash,
  Users,
  CheckCircle,
  Loader2,
  ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { usePermissions } from "@/hooks/usePermissions";
import {
  useGetAdminJeepByIdQuery,
  useUpdateJeepMutation,
  useDeleteJeepMutation,
  useUpdateJeepAvailabilityMutation,
  useUpdateJeepActiveStatusMutation,
} from "@/store/api/jeepsApi";
import JeepFormSheet from "../components/admin/JeepFormSheet";
import DeleteConfirmDialog from "../components/admin/DeleteConfirmDialog";

function SectionLabel({ children }) {
  return (
    <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted mb-2">
      {children}
    </p>
  );
}

function InfoRow({ icon: Icon, label, value }) {
  if (!value) return null;
  return (
    <div className="flex items-center gap-3 py-2 border-b border-[var(--border)] last:border-0">
      <Icon className="w-3.5 h-3.5 text-muted shrink-0" />
      <span className="text-xs text-muted w-24 shrink-0">{label}</span>
      <span className="text-xs font-medium text-theme flex-1">{value}</span>
    </div>
  );
}

export default function AdminJeepDetailPage() {
  const { jeepId } = useParams();
  const navigate = useNavigate();
  const { canEdit, canDelete } = usePermissions();

  const [showEditSheet, setShowEditSheet] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  const { data, isLoading, isError } = useGetAdminJeepByIdQuery(jeepId);
  const jeep = data?.data;

  const [updateJeep, { isLoading: isUpdating }] = useUpdateJeepMutation();
  const [deleteJeep, { isLoading: isDeleting }] = useDeleteJeepMutation();
  const [updateAvail, { isLoading: isUpdatingAvail }] =
    useUpdateJeepAvailabilityMutation();
  const [updateActive, { isLoading: isUpdatingActive }] =
    useUpdateJeepActiveStatusMutation();

  const handleEdit = async (formData) => {
    try {
      await updateJeep({ jeepId, formData }).unwrap();
      toast.success("Jeep updated");
      setShowEditSheet(false);
    } catch (err) {
      toast.error(err?.data?.message || "Failed to update jeep");
    }
  };

  const handleDelete = async () => {
    try {
      await deleteJeep(jeepId).unwrap();
      toast.success("Jeep deleted");
      navigate("/admin/jeeps", { replace: true });
    } catch (err) {
      toast.error(err?.data?.message || "Failed to delete jeep");
    }
  };

  const handleAvailToggle = async () => {
    const current = jeep?.availability?.isAvailable ?? true;
    try {
      await updateAvail({ jeepId, isAvailable: !current }).unwrap();
      toast.success(!current ? "Marked as available" : "Marked as unavailable");
    } catch {
      toast.error("Failed to update availability");
    }
  };

  const handleActiveToggle = async () => {
    const current = jeep?.availability?.isActive ?? true;
    try {
      await updateActive({ jeepId, isActive: !current }).unwrap();
      toast.success(!current ? "Jeep activated" : "Jeep deactivated");
    } catch {
      toast.error("Failed to update status");
    }
  };

  if (isLoading)
    return (
      <div className="max-w-xl mx-auto space-y-4 pb-10">
        <Skeleton className="h-8 w-32" />
        <Skeleton className="h-52 w-full rounded-2xl" />
        <Skeleton className="h-6 w-2/3" />
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-12 w-full rounded-xl" />
        ))}
      </div>
    );

  if (isError || !jeep)
    return (
      <div className="text-center py-20 text-muted text-sm">
        Jeep not found.{" "}
        <button
          onClick={() => navigate(-1)}
          className="text-[var(--primary)] hover:underline ml-1"
        >
          Go back
        </button>
      </div>
    );

  const isActive = jeep.availability?.isActive ?? true;
  const isAvailable = jeep.availability?.isAvailable ?? true;

  return (
    <div className="max-w-xl mx-auto pb-12">
      {/* ── Top bar ── */}
      <div className="flex items-center gap-2 mb-5 flex-wrap">
        <button
          onClick={() => navigate(-1)}
          className="group flex items-center gap-1.5 text-xs text-muted hover:text-theme transition-colors mr-auto"
        >
          <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
          Jeeps
        </button>

        {/* Audit logs */}
        <Button
          variant="outline"
          size="sm"
          onClick={() => navigate(`/admin/jeeps/${jeepId}/audit`)}
          className="h-8 gap-1.5 border-[var(--border)] text-muted hover:text-theme text-xs"
        >
          <History className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Audit Logs</span>
        </Button>

        {/* Driver detail */}
        {jeep.driver?.id && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate(`/admin/jeep-drivers/${jeep.driver.id}`)}
            className="h-8 gap-1.5 border-[var(--border)] text-muted hover:text-theme text-xs"
          >
            <User className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Driver</span>
          </Button>
        )}

        {canEdit && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowEditSheet(true)}
            className="h-8 gap-1.5 border-[var(--border)] text-theme text-xs"
          >
            <Edit className="w-3.5 h-3.5" />
            Edit
          </Button>
        )}

        {canDelete && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowDeleteDialog(true)}
            className="h-8 gap-1.5 border-red-200 text-red-600 hover:bg-red-50 text-xs"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Delete
          </Button>
        )}
      </div>

      {/* ── Hero ── */}
      <div className="relative h-52 rounded-2xl overflow-hidden bg-[var(--border)] mb-5">
        {jeep.mainImage ? (
          <img
            src={jeep.mainImage}
            alt={jeep.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-muted/30">
            <Car className="w-16 h-16" />
          </div>
        )}
        <div className="absolute top-3 left-3 flex gap-1.5">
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
      </div>

      {/* ── Name & meta ── */}
      <h1 className="text-xl font-heading font-bold text-theme mb-1">
        {jeep.name}
      </h1>
      <div className="flex items-center gap-3 flex-wrap mb-4 text-xs text-muted">
        <span className="flex items-center gap-1">
          <MapPin className="w-3.5 h-3.5" />
          {jeep.region}
        </span>
        {jeep.stats?.viewCount > 0 && (
          <span className="flex items-center gap-1">
            <Eye className="w-3.5 h-3.5" />
            {jeep.stats.viewCount} views
          </span>
        )}
        {jeep.stats?.averageRating > 0 && (
          <span className="flex items-center gap-1 text-amber-500 font-semibold">
            <Star className="w-3.5 h-3.5 fill-amber-400" />
            {jeep.stats.averageRating.toFixed(1)}
          </span>
        )}
      </div>

      {/* ── Quick actions ── */}
      {canEdit && (
        <div className="grid grid-cols-2 gap-2 mb-5">
          <Button
            variant="outline"
            size="sm"
            onClick={handleAvailToggle}
            disabled={isUpdatingAvail}
            className={cn(
              "h-9 gap-1.5 text-xs border-[var(--border)]",
              isAvailable
                ? "text-amber-600 border-amber-200 hover:bg-amber-50"
                : "text-emerald-600 border-emerald-200 hover:bg-emerald-50",
            )}
          >
            {isUpdatingAvail ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : isAvailable ? (
              <ToggleRight className="w-3.5 h-3.5" />
            ) : (
              <ToggleLeft className="w-3.5 h-3.5" />
            )}
            {isAvailable ? "Mark Unavailable" : "Mark Available"}
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={handleActiveToggle}
            disabled={isUpdatingActive}
            className={cn(
              "h-9 gap-1.5 text-xs border-[var(--border)]",
              isActive
                ? "text-red-600 border-red-200 hover:bg-red-50"
                : "text-emerald-600 border-emerald-200 hover:bg-emerald-50",
            )}
          >
            {isUpdatingActive ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : isActive ? (
              <ToggleRight className="w-3.5 h-3.5" />
            ) : (
              <ToggleLeft className="w-3.5 h-3.5" />
            )}
            {isActive ? "Deactivate" : "Activate"}
          </Button>
        </div>
      )}

      {/* ── Vehicle details ── */}
      <div className="p-3 rounded-xl border border-[var(--border)] bg-card mb-4">
        <SectionLabel>Vehicle Details</SectionLabel>
        <InfoRow
          icon={Hash}
          label="Jeep Number"
          value={jeep.vehicle?.jeepNumber}
        />
        <InfoRow icon={Car} label="Type" value={jeep.vehicle?.vehicleType} />
        <InfoRow
          icon={Users}
          label="Capacity"
          value={
            jeep.vehicle?.capacity ? `${jeep.vehicle.capacity} seats` : null
          }
        />
        <InfoRow icon={MapPin} label="Region" value={jeep.region} />
      </div>

      {/* ── Driver card ── */}
      {jeep.driver && (
        <div className="mb-4">
          <SectionLabel>Assigned Driver</SectionLabel>
          <button
            onClick={() =>
              jeep.driver?.id &&
              navigate(`/admin/jeep-drivers/${jeep.driver.id}`)
            }
            className="w-full flex items-center gap-3 px-3 py-3 rounded-xl border border-[var(--border)] bg-card hover:border-[var(--primary)]/50 transition-all group text-left"
          >
            <div className="w-10 h-10 rounded-full bg-[var(--primary)]/10 flex items-center justify-center shrink-0">
              <User className="w-5 h-5 text-[var(--primary)]" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-theme truncate">
                {jeep.driver.name}
              </p>
              {jeep.driver.phone && (
                <p className="text-xs text-muted">{jeep.driver.phone}</p>
              )}
            </div>
            <ChevronRight className="w-4 h-4 text-muted group-hover:text-[var(--primary)] transition-colors shrink-0" />
          </button>
        </div>
      )}

      {/* ── Description ── */}
      {jeep.description && (
        <div className="mb-4">
          <SectionLabel>Description</SectionLabel>
          <p className="text-sm text-muted leading-relaxed">
            {jeep.description}
          </p>
        </div>
      )}

      {/* ── Audit CTA ── */}
      <div className="pt-4 border-t border-[var(--border)]">
        <button
          onClick={() => navigate(`/admin/jeeps/${jeepId}/audit`)}
          className="flex items-center gap-2 text-xs text-muted hover:text-theme transition-colors"
        >
          <History className="w-3.5 h-3.5" />
          View full audit history
          <ChevronRight className="w-3.5 h-3.5 ml-auto" />
        </button>
      </div>

      {/* ── Edit sheet ── */}
      <JeepFormSheet
        open={showEditSheet}
        onOpenChange={setShowEditSheet}
        jeep={jeep}
        onSubmit={(formData) => handleEdit(formData)}
        isLoading={isUpdating}
      />

      {/* ── Delete confirm ── */}
      <DeleteConfirmDialog
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        title="Delete Jeep"
        description="This will permanently delete the jeep. The driver will remain. This cannot be undone."
        itemName={jeep.name}
        onConfirm={handleDelete}
        isLoading={isDeleting}
      />
    </div>
  );
}
