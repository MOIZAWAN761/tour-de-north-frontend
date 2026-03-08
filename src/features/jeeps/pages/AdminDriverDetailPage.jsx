//

// src/features/jeeps/pages/AdminDriverDetailPage.jsx
import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import {
  ArrowLeft, Edit, Trash2, ToggleLeft, ToggleRight, History,
  User, Phone, CreditCard, MapPin, Car, Plus, Hash,
  ChevronRight, Loader2, Users,
} from "lucide-react";
import { Button   } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { usePermissions } from "@/hooks/usePermissions";
import {
  useGetAdminDriverByIdQuery,
  useUpdateDriverMutation,
  useUpdateDriverActiveStatusMutation,
  useDeleteDriverMutation,
} from "@/store/api/jeepsApi";
import DriverFormSheet    from "../components/admin/DriverFormSheet";
import DeleteConfirmDialog from "../components/admin/DeleteConfirmDialog";
import JeepFormSheet      from "../components/admin/JeepFormSheet";
import {
  useCreateJeepWithExistingDriverMutation,
  useCreateJeepWithNewDriverMutation,
} from "@/store/api/jeepsApi";

function SectionLabel({ children }) {
  return (
    <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted mb-2">{children}</p>
  );
}

function InfoRow({ icon: Icon, label, value }) {
  if (!value) return null;
  return (
    <div className="flex items-center gap-3 py-2.5 border-b border-[var(--border)] last:border-0">
      <Icon className="w-3.5 h-3.5 text-muted shrink-0" />
      <span className="text-xs text-muted w-20 shrink-0">{label}</span>
      <span className="text-xs font-medium text-theme font-mono flex-1">{value}</span>
    </div>
  );
}

function JeepRow({ jeep, onClick }) {
  const isActive    = jeep.is_active    ?? jeep.isActive    ?? true;
  const isAvailable = jeep.is_available ?? jeep.isAvailable ?? true;
  return (
    <button onClick={() => onClick(jeep.id)}
      className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl border border-[var(--border)] bg-card hover:border-[var(--primary)]/50 transition-all group text-left">
      <Car className="w-4 h-4 text-muted shrink-0" />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-theme truncate">{jeep.name}</p>
        <p className="text-xs text-muted font-mono">{jeep.jeep_number ?? jeep.jeepNumber} · {jeep.region}</p>
      </div>
      <span className={cn(
        "px-1.5 py-0.5 rounded text-[10px] font-semibold shrink-0",
        !isActive    ? "bg-gray-100 text-gray-500"      :
        !isAvailable ? "bg-amber-100 text-amber-700"    :
                       "bg-emerald-100 text-emerald-700"
      )}>
        {!isActive ? "Inactive" : !isAvailable ? "Booked" : "Available"}
      </span>
      <ChevronRight className="w-3.5 h-3.5 text-muted group-hover:text-[var(--primary)] transition-colors shrink-0" />
    </button>
  );
}

export default function AdminDriverDetailPage() {
  const { driverId } = useParams();
  const navigate      = useNavigate();
  const { canEdit, canDelete,canCreate } = usePermissions();

  const [showEditSheet,    setShowEditSheet]    = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showAddJeepSheet, setShowAddJeepSheet] = useState(false);

  const { data, isLoading, isError } = useGetAdminDriverByIdQuery(
    { driverId, includeJeeps: true }
  );
  const driver = data?.data;

  const [updateDriver,       { isLoading: isUpdating       }] = useUpdateDriverMutation();
  const [updateActiveStatus, { isLoading: isUpdatingActive }] = useUpdateDriverActiveStatusMutation();
  const [deleteDriver,       { isLoading: isDeleting       }] = useDeleteDriverMutation();
  const [createJeepNew,      { isLoading: isCreatingJeep   }] = useCreateJeepWithNewDriverMutation();
  const [createJeepExisting, { isLoading: isCreatingJeep2  }] = useCreateJeepWithExistingDriverMutation();

  const handleEdit = async (body) => {
    try {
      await updateDriver({ driverId, body }).unwrap();
      toast.success("Driver updated");
      setShowEditSheet(false);
    } catch (err) {
      toast.error(err?.data?.message || "Failed to update driver");
    }
  };

  const handleActiveToggle = async () => {
    try {
      await updateActiveStatus({ driverId, isActive: !driver.isActive }).unwrap();
      toast.success(driver.isActive ? "Driver deactivated" : "Driver activated");
    } catch {
      toast.error("Failed to update status");
    }
  };

  const handleDelete = async () => {
    try {
      await deleteDriver(driverId).unwrap();
      toast.success("Driver deleted");
      navigate("/admin/jeep-drivers", { replace: true });
    } catch (err) {
      // Backend blocks delete if driver has jeeps — surface this error
      toast.error(err?.data?.message || "Cannot delete driver");
      setShowDeleteDialog(false);
    }
  };

  // Add jeep to this driver (use existing driver mode, pre-filling driverId)
  const handleAddJeep = async (formData, mode) => {
    try {
      if (mode === "existing") {
        // driverId already filled in form
        await createJeepExisting(formData).unwrap();
      } else {
        await createJeepNew(formData).unwrap();
      }
      toast.success("Jeep created");
      setShowAddJeepSheet(false);
    } catch (err) {
      toast.error(err?.data?.message || "Failed to create jeep");
    }
  };

  if (isLoading) return (
    <div className="max-w-xl mx-auto space-y-4 pb-10">
      <Skeleton className="h-8 w-32" />
      <Skeleton className="h-24 w-full rounded-2xl" />
      {[1,2,3].map(i => <Skeleton key={i} className="h-12 w-full rounded-xl" />)}
    </div>
  );

  if (isError || !driver) return (
    <div className="text-center py-20 text-muted text-sm">
      Driver not found. <button onClick={() => navigate(-1)} className="text-[var(--primary)] hover:underline ml-1">Go back</button>
    </div>
  );

  const jeeps = driver.jeeps ?? [];

  return (
    <div className="max-w-xl mx-auto pb-12">

      {/* ── Top bar ── */}
      <div className="flex items-center gap-2 mb-5 flex-wrap">
        <button onClick={() => navigate(-1)}
          className="group flex items-center gap-1.5 text-xs text-muted hover:text-theme transition-colors mr-auto">
          <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
          Drivers
        </button>

        <Button variant="outline" size="sm"
          onClick={() => navigate(`/admin/jeep-drivers/${driverId}/audit`)}
          className="h-8 gap-1.5 border-[var(--border)] text-muted hover:text-theme text-xs">
          <History className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Audit</span>
        </Button>

        {canEdit && (
          <Button variant="outline" size="sm"
            onClick={() => setShowEditSheet(true)}
            className="h-8 gap-1.5 border-[var(--border)] text-theme text-xs">
            <Edit className="w-3.5 h-3.5" />
            Edit
          </Button>
        )}

        {canDelete && (
          <Button variant="outline" size="sm"
            onClick={() => setShowDeleteDialog(true)}
            className="h-8 gap-1.5 border-red-200 text-red-600 hover:bg-red-50 text-xs">
            <Trash2 className="w-3.5 h-3.5" />
            Delete
          </Button>
        )}
      </div>

      {/* ── Driver profile card ── */}
      <div className="flex items-center gap-4 p-4 rounded-2xl border border-[var(--border)] bg-card mb-5">
        <div className="w-14 h-14 rounded-full bg-[var(--primary)]/10 flex items-center justify-center shrink-0">
          <User className="w-7 h-7 text-[var(--primary)]" />
        </div>
        <div className="flex-1 min-w-0">
          <h1 className="text-lg font-heading font-bold text-theme">{driver.fullName}</h1>
          <div className="flex items-center gap-2 mt-0.5">
            <span className={cn(
              "px-2 py-0.5 rounded-full text-[10px] font-semibold",
              driver.isActive ? "bg-emerald-100 text-emerald-700" : "bg-gray-100 text-gray-500"
            )}>
              {driver.isActive ? "Active" : "Inactive"}
            </span>
            <span className="text-xs text-muted flex items-center gap-1">
              <Car className="w-3 h-3" />{jeeps.length} jeep{jeeps.length !== 1 ? "s" : ""}
            </span>
          </div>
        </div>
      </div>

      {/* ── Activate / Deactivate ── */}
      {canEdit && (
        <Button variant="outline" size="sm" onClick={handleActiveToggle}
          disabled={isUpdatingActive}
          className={cn(
            "w-full mb-4 h-9 gap-2 text-xs border-[var(--border)]",
            driver.isActive ? "text-red-600 border-red-200 hover:bg-red-50" : "text-emerald-600 border-emerald-200 hover:bg-emerald-50"
          )}>
          {isUpdatingActive
            ? <Loader2 className="w-3.5 h-3.5 animate-spin" />
            : driver.isActive ? <ToggleRight className="w-3.5 h-3.5" /> : <ToggleLeft className="w-3.5 h-3.5" />}
          {driver.isActive ? "Deactivate Driver" : "Activate Driver"}
        </Button>
      )}

      {/* ── Info ── */}
      <div className="p-3 rounded-xl border border-[var(--border)] bg-card mb-4">
        <SectionLabel>Driver Information</SectionLabel>
        <InfoRow icon={Hash}       label="Driver ID" value={`#${driver.id}`} />
        <InfoRow icon={Phone}      label="Phone"     value={driver.phone} />
        <InfoRow icon={CreditCard} label="CNIC"      value={driver.cnic} />
        <InfoRow icon={MapPin}     label="Address"   value={driver.address} />
      </div>

      {/* ── Jeeps list ── */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <SectionLabel>Associated Jeeps ({jeeps.length})</SectionLabel>
          {canCreate && (
            <Button variant="outline" size="sm" onClick={() => setShowAddJeepSheet(true)}
              className="h-7 gap-1 border-[var(--border)] text-muted hover:text-theme text-xs">
              <Plus className="w-3 h-3" />
              Add Jeep
            </Button>
          )}
        </div>

        {jeeps.length === 0 ? (
          <div className="text-center py-8 border border-dashed border-[var(--border)] rounded-xl">
            <Car className="w-8 h-8 text-muted/30 mx-auto mb-2" />
            <p className="text-xs text-muted">No jeeps assigned to this driver yet.</p>
            {canCreate && (
              <button onClick={() => setShowAddJeepSheet(true)}
                className="mt-2 text-xs text-[var(--primary)] hover:underline">Add first jeep →</button>
            )}
          </div>
        ) : (
          <div className="space-y-2">
            {jeeps.map((jeep) => (
              <JeepRow key={jeep.id} jeep={jeep}
                onClick={(id) => navigate(`/admin/jeeps/${id}`)} />
            ))}
          </div>
        )}
      </div>

      {/* ── Sheets & dialogs ── */}
      <DriverFormSheet
        open={showEditSheet}
        onOpenChange={setShowEditSheet}
        driver={driver}
        onSubmit={handleEdit}
        isLoading={isUpdating}
      />

      <DeleteConfirmDialog
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        title="Delete Driver"
        description={jeeps.length > 0
          ? `This driver has ${jeeps.length} jeep(s). You must delete those jeeps first before deleting the driver.`
          : "This will permanently delete the driver. This cannot be undone."}
        itemName={driver.fullName}
        onConfirm={handleDelete}
        isLoading={isDeleting}
      />

      {/* Add Jeep sheet — locked to this driver, no "New Driver" tab shown */}
      <JeepFormSheet
        open={showAddJeepSheet}
        onOpenChange={setShowAddJeepSheet}
        onSubmit={handleAddJeep}
        isLoading={isCreatingJeep || isCreatingJeep2}
        lockedDriverId={driver?.id}
      />
    </div>
  );
}