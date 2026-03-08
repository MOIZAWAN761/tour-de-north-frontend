// src/features/hotels/components/admin/HotelFormSheet.jsx
import { useState, useRef, useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Upload,
  ImageIcon,
  MapPin,
  Loader2,
  Info,
  Phone,
  Mail,
  Navigation,
} from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import {
  createHotelSchema,
  updateHotelSchema,
} from "../../validations/hotel.validation";
import {
  REGIONS,
  MONTHS,
  COMMON_AMENITIES,
} from "../../config/hotelFormConfig";

const FIELD =
  "bg-card border-[var(--border)] text-theme placeholder:text-muted focus:border-[var(--primary)] transition-colors text-sm";

function FieldError({ message }) {
  if (!message) return null;
  return <p className="text-red-500 text-xs mt-1">{message}</p>;
}

function SectionLabel({ children }) {
  return (
    <p className="text-xs font-semibold uppercase tracking-wide text-muted pb-1 pt-2 border-t border-[var(--border)]">
      {children}
    </p>
  );
}

function AmenityCheckbox({ id, label, checked, onChange }) {
  return (
    <label
      className={cn(
        "flex items-center gap-2 px-2.5 py-1.5 rounded-lg border cursor-pointer transition-all text-xs",
        checked
          ? "border-[var(--primary)] bg-[var(--primary)]/8 text-[var(--primary)] font-medium"
          : "border-[var(--border)] text-muted hover:border-[var(--primary)]/50 hover:text-theme",
      )}
    >
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        className="sr-only"
      />
      <span
        className={cn(
          "w-3.5 h-3.5 rounded border-2 flex items-center justify-center shrink-0 transition-all",
          checked
            ? "border-[var(--primary)] bg-[var(--primary)]"
            : "border-muted/50",
        )}
      >
        {checked && <span className="w-1.5 h-1.5 rounded-sm bg-white" />}
      </span>
      {label}
    </label>
  );
}

const defaultValues = (data) =>
  data
    ? {
        name: data.name || "",
        address: data.address || "",
        region: data.region || "",
        latitude: data.location?.latitude?.toString() || "",
        longitude: data.location?.longitude?.toString() || "",
        phone: data.contact?.phone || "",
        email: data.contact?.email || "",
        description: data.description || "",
        isAllSeason: data.seasonal?.isAllSeason ?? false,
        seasonOpenFrom: data.seasonal?.openFrom?.toString() || "",
        seasonOpenTo: data.seasonal?.openTo?.toString() || "",
        amenities: (data.amenities || []).map((a) => a.name ?? a),
      }
    : {
        name: "",
        address: "",
        region: "",
        latitude: "",
        longitude: "",
        phone: "",
        email: "",
        description: "",
        isAllSeason: false,
        seasonOpenFrom: "",
        seasonOpenTo: "",
        amenities: [],
      };

export default function HotelFormSheet({
  open,
  onOpenChange,
  onSubmit,
  isLoading,
  editData = null,
}) {
  const isEdit = !!editData;
  const schema = isEdit ? updateHotelSchema : createHotelSchema;

  const {
    register,
    handleSubmit,
    control,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    mode: "onChange",
    defaultValues: defaultValues(editData),
  });

  const isAllSeason = watch("isAllSeason");
  const amenities = watch("amenities") || [];

  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(editData?.mainImage || null);
  const [imageError, setImageError] = useState("");
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (open) {
      reset(defaultValues(editData));
      setImageFile(null);
      setImagePreview(editData?.mainImage || null);
      setImageError("");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, editData?.id]);

  const handleImageSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const ok = ["image/jpeg", "image/png", "image/gif", "image/webp"].includes(
      file.type,
    );
    if (!ok) {
      setImageError("Only JPG, PNG, GIF, WEBP allowed");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setImageError("Image must be less than 10 MB");
      return;
    }
    setImageError("");
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const toggleAmenity = (id) => {
    const current = amenities;
    const next = current.includes(id)
      ? current.filter((a) => a !== id)
      : [...current, id];
    setValue("amenities", next, { shouldValidate: false });
  };

  const handleFormSubmit = (data) => {
    if (!isEdit && !imageFile) {
      setImageError("Main image is required");
      return;
    }

    const formData = new FormData();
    if (imageFile) formData.append("image", imageFile);

    formData.append("name", data.name);
    formData.append("address", data.address);
    formData.append("region", data.region);
    formData.append("latitude", data.latitude);
    formData.append("longitude", data.longitude);
    if (data.phone) formData.append("phone", data.phone);
    if (data.email) formData.append("email", data.email);
    if (data.description) formData.append("description", data.description);

    formData.append("isAllSeason", String(data.isAllSeason));
    if (!data.isAllSeason && data.seasonOpenFrom)
      formData.append("seasonOpenFrom", data.seasonOpenFrom);
    if (!data.isAllSeason && data.seasonOpenTo)
      formData.append("seasonOpenTo", data.seasonOpenTo);

    // Amenities serialized as JSON array of {name} objects (as backend expects)
    const amenitiesPayload = (data.amenities || []).map((id) => {
      const found = COMMON_AMENITIES.find((a) => a.id === id);
      return found ? { name: found.label } : { name: id };
    });
    formData.append("amenities", JSON.stringify(amenitiesPayload));

    onSubmit(formData);
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="w-full sm:max-w-md overflow-y-auto bg-[var(--bg)] border-[var(--border)]"
      >
        <SheetHeader className="mb-4">
          <SheetTitle className="text-theme font-heading">
            {isEdit ? "Edit Hotel" : "Add New Hotel"}
          </SheetTitle>
          <SheetDescription className="text-muted text-xs">
            {isEdit
              ? "Update hotel details. Leave image blank to keep existing."
              : "Fill in the details to add a new hotel."}
          </SheetDescription>
        </SheetHeader>

        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-3">
          {/* ── Image ── */}
          <div>
            <Label className="text-xs font-medium text-theme">
              Main Image {!isEdit && <span className="text-red-500">*</span>}
            </Label>
            <div
              onClick={() => fileInputRef.current?.click()}
              className={cn(
                "mt-1 border-2 border-dashed rounded-xl overflow-hidden cursor-pointer transition-colors hover:border-[var(--primary)]",
                imagePreview
                  ? "h-40 border-[var(--border)]"
                  : "h-28 border-[var(--border)]",
              )}
            >
              {imagePreview ? (
                <div className="relative w-full h-full group">
                  <img
                    src={imagePreview}
                    alt="preview"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                    <div className="text-white text-center text-xs">
                      <Upload className="w-5 h-5 mx-auto mb-1" />
                      Change image
                    </div>
                  </div>
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-muted gap-1">
                  <ImageIcon className="w-7 h-7" />
                  <span className="text-xs">Click to upload</span>
                  <span className="text-[11px] opacity-60">
                    JPG, PNG, WEBP · max 10 MB
                  </span>
                </div>
              )}
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/gif,image/webp"
              onChange={handleImageSelect}
              className="hidden"
            />
            {imageError && (
              <p className="text-red-500 text-xs mt-1">{imageError}</p>
            )}
          </div>

          {/* ── Basic info ── */}
          <SectionLabel>Basic Information</SectionLabel>

          <div>
            <Label className="text-xs font-medium text-theme">
              Hotel Name <span className="text-red-500">*</span>
            </Label>
            <div className="relative mt-1">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted pointer-events-none" />
              <Input
                {...register("name")}
                placeholder="e.g. Pine View Hotel"
                className={cn(FIELD, "pl-9 h-9")}
              />
            </div>
            <FieldError message={errors.name?.message} />
          </div>

          <div>
            <Label className="text-xs font-medium text-theme">
              Address <span className="text-red-500">*</span>
            </Label>
            <Input
              {...register("address")}
              placeholder="e.g. Main Road, Naran"
              className={cn(FIELD, "mt-1 h-9")}
            />
            <FieldError message={errors.address?.message} />
          </div>

          <div>
            <Label className="text-xs font-medium text-theme">
              Region <span className="text-red-500">*</span>
            </Label>
            <Controller
              control={control}
              name="region"
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger className={cn(FIELD, "mt-1 h-9 w-full")}>
                    <SelectValue placeholder="Select region" />
                  </SelectTrigger>
                  <SelectContent className="bg-[var(--bg)] border-[var(--border)]">
                    {REGIONS.map((r) => (
                      <SelectItem
                        key={r.id}
                        value={r.id}
                        className="text-theme cursor-pointer text-sm focus:bg-[var(--primary)] focus:text-white"
                      >
                        {r.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            <FieldError message={errors.region?.message} />
          </div>

          <div>
            <Label className="text-xs font-medium text-theme">
              Description
            </Label>
            <Textarea
              {...register("description")}
              placeholder="Describe the hotel, surroundings, ambiance…"
              className={cn(FIELD, "mt-1 resize-none min-h-[70px] text-xs")}
            />
            <FieldError message={errors.description?.message} />
          </div>

          {/* ── Contact ── */}
          <SectionLabel>Contact Information</SectionLabel>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <Label className="text-xs font-medium text-theme">Phone</Label>
              <div className="relative mt-1">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted pointer-events-none" />
                <Input
                  {...register("phone")}
                  placeholder="+92 300 0000000"
                  className={cn(FIELD, "pl-9 h-9")}
                />
              </div>
              <FieldError message={errors.phone?.message} />
            </div>
            <div>
              <Label className="text-xs font-medium text-theme">Email</Label>
              <div className="relative mt-1">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted pointer-events-none" />
                <Input
                  {...register("email")}
                  placeholder="hotel@example.com"
                  className={cn(FIELD, "pl-9 h-9")}
                />
              </div>
              <FieldError message={errors.email?.message} />
            </div>
          </div>

          {/* ── Coordinates ── */}
          <SectionLabel>GPS Coordinates</SectionLabel>

          <div className="flex items-start gap-1.5 text-xs text-muted bg-blue-50 border border-blue-100 rounded-lg px-2.5 py-2">
            <Info className="w-3.5 h-3.5 text-blue-500 flex-shrink-0 mt-0.5" />
            <span>
              Must be within Mansehra district (Lat 34.2–35.2°, Lon 73.1–74.0°)
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <Label className="text-xs font-medium text-theme">
                Latitude <span className="text-red-500">*</span>
              </Label>
              <div className="relative mt-1">
                <Navigation className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted pointer-events-none" />
                <Input
                  {...register("latitude")}
                  placeholder="34.87"
                  className={cn(FIELD, "pl-9 h-9")}
                />
              </div>
              <FieldError message={errors.latitude?.message} />
            </div>
            <div>
              <Label className="text-xs font-medium text-theme">
                Longitude <span className="text-red-500">*</span>
              </Label>
              <div className="relative mt-1">
                <Navigation className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted pointer-events-none" />
                <Input
                  {...register("longitude")}
                  placeholder="73.69"
                  className={cn(FIELD, "pl-9 h-9")}
                />
              </div>
              <FieldError message={errors.longitude?.message} />
            </div>
          </div>

          {/* ── Season ── */}
          <SectionLabel>Season</SectionLabel>

          {/* All season toggle */}
          <label className="flex items-center gap-2.5 cursor-pointer group">
            <Controller
              control={control}
              name="isAllSeason"
              render={({ field }) => (
                <button
                  type="button"
                  onClick={() => field.onChange(!field.value)}
                  className={cn(
                    "w-9 h-5 rounded-full transition-colors relative shrink-0",
                    field.value ? "bg-[var(--primary)]" : "bg-muted/40",
                  )}
                >
                  <span
                    className={cn(
                      "absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform",
                      field.value ? "translate-x-4" : "translate-x-0.5",
                    )}
                  />
                </button>
              )}
            />
            <span className="text-sm text-theme">Open all year round</span>
          </label>

          {/* Season months (only when not all-season) */}
          {!isAllSeason && (
            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label className="text-xs font-medium text-theme">
                  Open From
                </Label>
                <Controller
                  control={control}
                  name="seasonOpenFrom"
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger className={cn(FIELD, "mt-1 h-9 w-full")}>
                        <SelectValue placeholder="Month" />
                      </SelectTrigger>
                      <SelectContent className="bg-[var(--bg)] border-[var(--border)] max-h-48">
                        {MONTHS.map((m) => (
                          <SelectItem
                            key={m.id}
                            value={m.id}
                            className="text-theme cursor-pointer text-sm focus:bg-[var(--primary)] focus:text-white"
                          >
                            {m.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
                <FieldError message={errors.seasonOpenFrom?.message} />
              </div>
              <div>
                <Label className="text-xs font-medium text-theme">
                  Open To
                </Label>
                <Controller
                  control={control}
                  name="seasonOpenTo"
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger className={cn(FIELD, "mt-1 h-9 w-full")}>
                        <SelectValue placeholder="Month" />
                      </SelectTrigger>
                      <SelectContent className="bg-[var(--bg)] border-[var(--border)] max-h-48">
                        {MONTHS.map((m) => (
                          <SelectItem
                            key={m.id}
                            value={m.id}
                            className="text-theme cursor-pointer text-sm focus:bg-[var(--primary)] focus:text-white"
                          >
                            {m.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
                <FieldError message={errors.seasonOpenTo?.message} />
              </div>
            </div>
          )}

          {/* ── Amenities ── */}
          <SectionLabel>Amenities</SectionLabel>

          <div className="grid grid-cols-2 gap-1.5">
            {COMMON_AMENITIES.map((a) => (
              <AmenityCheckbox
                key={a.id}
                id={a.id}
                label={a.label}
                checked={amenities.includes(a.id)}
                onChange={() => toggleAmenity(a.id)}
              />
            ))}
          </div>

          {/* ── Actions ── */}
          <div className="flex gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              className="flex-1 h-9 border-[var(--border)] text-theme text-sm"
              onClick={() => onOpenChange(false)}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="flex-1 h-9 font-semibold text-sm"
              style={{ background: "var(--primary)" }}
              disabled={isLoading || (!isEdit && !imageFile)}
            >
              {isLoading ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  {isEdit ? "Saving…" : "Creating…"}
                </span>
              ) : isEdit ? (
                "Save Changes"
              ) : (
                "Add Hotel"
              )}
            </Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
}
