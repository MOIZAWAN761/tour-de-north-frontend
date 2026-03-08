// src/features/hotels/pages/AdminHotelDetailPage.jsx
import { useState, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import {
  ArrowLeft,
  Edit,
  Trash2,
  ToggleLeft,
  ToggleRight,
  MapPin,
  Eye,
  Star,
  History,
  ImageIcon,
  Phone,
  Mail,
  Calendar,
  CheckCircle,
  Loader2,
  Upload,
  X,
  ChevronRight,
  Navigation,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { usePermissions } from "@/hooks/usePermissions";
import {
  useGetAdminHotelByIdQuery,
  useUpdateHotelMutation,
  useDeleteHotelMutation,
  useUpdateHotelActiveStatusMutation,
  useAddHotelImageMutation,
  useDeleteHotelImageMutation,
} from "@/store/api/hotelsApi";
import HotelFormSheet from "../components/admin/HotelFormSheet";
import DeleteConfirmDialog from "../components/admin/DeleteConfirmDialog";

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

function SectionLabel({ children }) {
  return (
    <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted mb-2">
      {children}
    </p>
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

function ContactRow({ icon: Icon, label, value, href }) {
  return (
    <a
      href={href}
      className="flex items-center gap-3 px-3 py-2.5 rounded-xl border border-[var(--border)] bg-card hover:border-[var(--primary)]/50 hover:bg-[var(--primary)]/5 transition-all group"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="w-9 h-9 rounded-xl bg-[var(--primary)]/10 flex items-center justify-center shrink-0">
        <Icon className="w-4 h-4 text-[var(--primary)]" />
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

// ── Image panel (inline, same pattern as places) ──────────────────────────────
function HotelImagesPanel({
  images,
  hotelId,
  onAdd,
  onDelete,
  isAdding,
  isDeleting,
  deletingId,
}) {
  const fileRef = useRef(null);
  const [previewFile, setPreviewFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [imgError, setImgError] = useState("");

  const handleFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const ok = ["image/jpeg", "image/png", "image/gif", "image/webp"].includes(
      file.type,
    );
    if (!ok) {
      setImgError("Only JPG, PNG, GIF, WEBP allowed");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setImgError("Max 10 MB");
      return;
    }
    setImgError("");
    setPreviewFile(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleUpload = async () => {
    if (!previewFile) return;
    const formData = new FormData();
    formData.append("image", previewFile);
    await onAdd(formData);
    setPreviewFile(null);
    setPreview(null);
    if (fileRef.current) fileRef.current.value = "";
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <p className="text-sm font-semibold text-theme">
          Additional Images{" "}
          <span className="text-muted font-normal text-xs">
            ({images.length})
          </span>
        </p>
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="flex items-center gap-1.5 text-xs text-[var(--primary)] hover:underline"
        >
          <Upload className="w-3.5 h-3.5" />
          Add Image
        </button>
      </div>

      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        onChange={handleFileSelect}
        className="hidden"
      />
      {imgError && <p className="text-red-500 text-xs mb-2">{imgError}</p>}

      {/* Pending upload preview */}
      {preview && (
        <div className="flex items-center gap-3 p-2 border border-[var(--primary)]/30 bg-[var(--primary)]/5 rounded-xl mb-3">
          <img
            src={preview}
            alt="preview"
            className="w-12 h-12 rounded-lg object-cover"
          />
          <div className="flex-1 min-w-0">
            <p className="text-xs text-theme truncate">{previewFile?.name}</p>
            <p className="text-[10px] text-muted">
              {(previewFile?.size / 1024).toFixed(0)} KB
            </p>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={() => {
                setPreviewFile(null);
                setPreview(null);
              }}
              className="p-1 text-muted hover:text-red-500 transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
            <Button
              size="sm"
              onClick={handleUpload}
              disabled={isAdding}
              className="h-7 px-2.5 text-xs"
              style={{ background: "var(--primary)" }}
            >
              {isAdding ? (
                <Loader2 className="w-3 h-3 animate-spin" />
              ) : (
                "Upload"
              )}
            </Button>
          </div>
        </div>
      )}

      {/* Images grid */}
      {images.length === 0 && !preview && (
        <div className="text-center py-6 border border-dashed border-[var(--border)] rounded-xl">
          <ImageIcon className="w-8 h-8 text-muted/20 mx-auto mb-1" />
          <p className="text-xs text-muted">No additional images</p>
        </div>
      )}

      <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
        {images.map((img) => (
          <div
            key={img.id}
            className="relative group aspect-square rounded-xl overflow-hidden bg-[var(--border)]"
          >
            <img
              src={img.url}
              alt={img.caption || "Hotel image"}
              className="w-full h-full object-cover"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <button
                onClick={() => onDelete(img.id)}
                disabled={isDeleting && deletingId === img.id}
                className="w-7 h-7 rounded-full bg-red-500 text-white flex items-center justify-center hover:bg-red-600 transition-colors"
              >
                {isDeleting && deletingId === img.id ? (
                  <Loader2 className="w-3 h-3 animate-spin" />
                ) : (
                  <X className="w-3 h-3" />
                )}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function AdminHotelDetailPage() {
  const { hotelId } = useParams();
  const navigate = useNavigate();
  const { canEdit, canDelete } = usePermissions();

  const { data, isLoading, isError } = useGetAdminHotelByIdQuery(hotelId);
  const hotel = data?.data;

  const [updateHotel, { isLoading: isUpdating }] = useUpdateHotelMutation();
  const [deleteHotel, { isLoading: isDeleting }] = useDeleteHotelMutation();
  const [updateActive, { isLoading: isUpdatingActive }] =
    useUpdateHotelActiveStatusMutation();
  const [addImage, { isLoading: isAddingImage }] = useAddHotelImageMutation();
  const [deleteImage, { isLoading: isDeletingImage }] =
    useDeleteHotelImageMutation();

  const [showEdit, setShowEdit] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  if (isLoading) {
    return (
      <div className="max-w-3xl mx-auto space-y-5 pb-10">
        <div className="flex items-center justify-between">
          <Skeleton className="h-7 w-20" />
          <div className="flex gap-2">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-8 w-20" />
            ))}
          </div>
        </div>
        <Skeleton className="h-56 w-full rounded-2xl" />
        <Skeleton className="h-7 w-1/2" />
        <Skeleton className="h-4 w-1/3" />
        <Skeleton className="h-20 w-full rounded-xl" />
        <Skeleton className="h-20 w-full rounded-xl" />
      </div>
    );
  }

  if (isError || !hotel) {
    return (
      <div className="flex flex-col items-center justify-center py-16 gap-3">
        <p className="text-muted text-sm">Hotel not found.</p>
        <Button variant="outline" size="sm" onClick={() => navigate(-1)}>
          Go back
        </Button>
      </div>
    );
  }

  // ── Handlers ──────────────────────────────────────────────────────────────
  const handleEditSubmit = async (formData) => {
    try {
      await updateHotel({ hotelId: hotel.id, formData }).unwrap();
      toast.success("Hotel updated");
      setShowEdit(false);
    } catch (err) {
      toast.error(err?.data?.message || "Failed to update");
    }
  };

  const handleDelete = async () => {
    try {
      await deleteHotel(hotel.id).unwrap();
      toast.success("Hotel deleted");
      navigate(-1);
    } catch {
      toast.error("Failed to delete");
    }
  };

  const handleToggleActive = async () => {
    try {
      await updateActive({
        hotelId: hotel.id,
        isActive: !hotel.isActive,
      }).unwrap();
      toast.success(hotel.isActive ? "Hotel deactivated" : "Hotel activated");
    } catch {
      toast.error("Failed to update status");
    }
  };

  const handleAddImage = async (formData) => {
    try {
      await addImage({ hotelId: hotel.id, formData }).unwrap();
      toast.success("Image added");
    } catch {
      toast.error("Failed to add image");
    }
  };

  const handleDeleteImage = async (imageId) => {
    setDeletingId(imageId);
    try {
      await deleteImage({ hotelId: hotel.id, imageId }).unwrap();
      toast.success("Image deleted");
    } catch {
      toast.error("Failed to delete image");
    } finally {
      setDeletingId(null);
    }
  };

  const phone = hotel.contact?.phone;
  const email = hotel.contact?.email;
  const seasonText = hotel.seasonal?.isAllSeason
    ? "Open all year round"
    : hotel.seasonal?.openFrom && hotel.seasonal?.openTo
      ? `Open ${MONTH_FULL[hotel.seasonal.openFrom]} – ${MONTH_FULL[hotel.seasonal.openTo]}`
      : null;
  const amenities = hotel.amenities ?? [];
  const imgs = (hotel.additionalImages ?? []).filter((i) => i.url);

  return (
    <div className="max-w-3xl mx-auto space-y-5 pb-10">
      {/* ── Top bar ── */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-1.5 text-sm text-muted hover:text-theme transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back
        </button>

        <div className="flex items-center gap-2 flex-wrap">
          {/* View audit logs — navigates to dedicated audit page */}
          {canEdit && (
            <Button
              variant="outline"
              size="sm"
              className="gap-1.5 border-[var(--border)] text-theme h-8 text-xs"
              onClick={() => navigate(`/admin/hotels/${hotel.id}/audit`)}
            >
              <History className="w-3.5 h-3.5" /> Audit Logs
            </Button>
          )}
          {canEdit && (
            <>
              <Button
                variant="outline"
                size="sm"
                className="gap-1.5 border-[var(--border)] text-theme h-8 text-xs"
                onClick={() => setShowEdit(true)}
              >
                <Edit className="w-3.5 h-3.5" /> Edit
              </Button>
              <Button
                variant="outline"
                size="sm"
                className={cn(
                  "gap-1.5 border-[var(--border)] h-8 text-xs",
                  hotel.isActive
                    ? "text-amber-600 hover:bg-amber-50"
                    : "text-green-600 hover:bg-green-50",
                )}
                onClick={handleToggleActive}
                disabled={isUpdatingActive}
              >
                {hotel.isActive ? (
                  <>
                    <ToggleRight className="w-3.5 h-3.5" /> Deactivate
                  </>
                ) : (
                  <>
                    <ToggleLeft className="w-3.5 h-3.5" /> Activate
                  </>
                )}
              </Button>
            </>
          )}
          {canDelete && (
            <Button
              variant="outline"
              size="sm"
              className="gap-1.5 border-red-200 text-red-500 hover:bg-red-50 h-8 text-xs"
              onClick={() => setShowDelete(true)}
            >
              <Trash2 className="w-3.5 h-3.5" /> Delete
            </Button>
          )}
        </div>
      </div>

      {/* ── Hero image ── */}
      <div className="relative h-52 sm:h-64 rounded-2xl overflow-hidden bg-[var(--border)]">
        {hotel.mainImage ? (
          <img
            src={hotel.mainImage}
            alt={hotel.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <ImageIcon className="w-12 h-12 text-muted/20" />
          </div>
        )}
        <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/60 to-transparent pointer-events-none" />
        <div className="absolute bottom-3 left-3 flex gap-2">
          {hotel.seasonal?.isAllSeason && (
            <span className="px-2 py-0.5 rounded-full text-[11px] font-bold text-white bg-emerald-500">
              ALL SEASON
            </span>
          )}
          {!hotel.isActive && (
            <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-black/70 text-white">
              INACTIVE
            </span>
          )}
        </div>
      </div>

      {/* ── Name + meta ── */}
      <div>
        <h1 className="text-xl font-heading font-bold text-theme leading-tight">
          {hotel.name}
        </h1>
        <div className="flex items-center gap-2 flex-wrap mt-2">
          <span className="flex items-center gap-1 text-xs text-muted">
            <MapPin className="w-3.5 h-3.5" />
            {hotel.region}
          </span>
          {hotel.address && (
            <span className="text-xs text-muted/70 truncate max-w-[200px]">
              {hotel.address}
            </span>
          )}
          {hotel.stats?.viewCount > 0 && (
            <span className="flex items-center gap-1 text-xs text-muted">
              <Eye className="w-3 h-3" />
              {hotel.stats.viewCount.toLocaleString()}
            </span>
          )}
          {hotel.stats?.averageRating > 0 && (
            <span className="flex items-center gap-1 text-xs text-muted">
              <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
              {hotel.stats.averageRating.toFixed(1)}
            </span>
          )}
        </div>

        {/* Coordinates */}
        <div className="inline-flex items-center gap-1.5 text-xs text-muted font-mono bg-[var(--border)]/60 rounded-lg px-2.5 py-1.5 mt-2">
          <Navigation className="w-3 h-3 text-[var(--primary)]" />
          {hotel.location?.latitude}, {hotel.location?.longitude}
        </div>

        {hotel.description && (
          <p className="text-sm text-muted leading-relaxed mt-3">
            {hotel.description}
          </p>
        )}
      </div>

      {/* ── Season info ── */}
      {seasonText && (
        <div className="flex items-center gap-3 p-3.5 rounded-xl bg-sky-50 border border-sky-200">
          <div className="w-9 h-9 rounded-xl bg-sky-100 flex items-center justify-center shrink-0">
            <Calendar className="w-4 h-4 text-sky-600" />
          </div>
          <p className="text-sm font-medium text-sky-800">{seasonText}</p>
        </div>
      )}

      {/* ── Contact ── */}
      {(phone || email) && (
        <div>
          <SectionLabel>Contact</SectionLabel>
          <div className="flex flex-col gap-2">
            {phone && (
              <ContactRow
                icon={Phone}
                label="Phone"
                value={phone}
                href={`tel:${phone.replace(/\s/g, "")}`}
              />
            )}
            {email && (
              <ContactRow
                icon={Mail}
                label="Email"
                value={email}
                href={`mailto:${email}`}
              />
            )}
          </div>
        </div>
      )}

      {/* ── Amenities ── */}
      {amenities.length > 0 && (
        <div>
          <SectionLabel>Amenities</SectionLabel>
          <div className="flex flex-wrap gap-1.5">
            {amenities.map((a, i) => (
              <AmenityPill key={i} name={a.name ?? a} />
            ))}
          </div>
        </div>
      )}

      {/* ── Additional images ── */}
      {canEdit && (
        <div className="border border-[var(--border)] rounded-xl p-4">
          <HotelImagesPanel
            images={imgs}
            hotelId={hotel.id}
            onAdd={handleAddImage}
            onDelete={handleDeleteImage}
            isAdding={isAddingImage}
            isDeleting={isDeletingImage}
            deletingId={deletingId}
          />
        </div>
      )}

      {/* ── Audit log CTA ── */}
      {canEdit && (
        <button
          onClick={() => navigate(`/admin/hotels/${hotel.id}/audit`)}
          className="w-full flex items-center justify-between px-4 py-3.5 bg-card border border-[var(--border)] rounded-xl hover:border-[var(--primary)]/50 transition-all group"
        >
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[var(--primary)]/10 flex items-center justify-center">
              <History className="w-4 h-4 text-[var(--primary)]" />
            </div>
            <div className="text-left">
              <p className="text-sm font-semibold text-theme">
                View Audit Logs
              </p>
              <p className="text-xs text-muted">
                See all changes and actions for this hotel
              </p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-muted group-hover:text-[var(--primary)] transition-colors" />
        </button>
      )}

      {/* ── Dialogs ── */}
      {canEdit && (
        <HotelFormSheet
          open={showEdit}
          onOpenChange={setShowEdit}
          onSubmit={handleEditSubmit}
          isLoading={isUpdating}
          editData={hotel}
        />
      )}
      {canDelete && (
        <DeleteConfirmDialog
          open={showDelete}
          onOpenChange={setShowDelete}
          onConfirm={handleDelete}
          isLoading={isDeleting}
          itemName={hotel.name}
        />
      )}
    </div>
  );
}
