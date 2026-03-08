// src/features/places/components/admin/PlaceFormSheet.jsx
import { useState, useRef, useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Upload, ImageIcon, MapPin, Loader2, Info } from "lucide-react";
import {
  Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription,
} from "@/components/ui/sheet";
import { Button }   from "@/components/ui/button";
import { Input }    from "@/components/ui/input";
import { Label }    from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { createPlaceSchema, updatePlaceSchema } from "../../validations/place.validation";
import { REGIONS, PLACE_TYPES, SAFETY_STATUSES } from "../../config/placeFormConfig";

const FIELD = "bg-card border-[var(--border)] text-theme placeholder:text-muted focus:border-[var(--primary)] transition-colors text-sm";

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

export default function PlaceFormSheet({
  open,
  onOpenChange,
  onSubmit,
  isLoading,
  editData = null,
}) {
  const isEdit = !!editData;
  const schema = isEdit ? updatePlaceSchema : createPlaceSchema;

  const defaultValues = (data) =>
    data
      ? {
          name:          data.name                         || "",
          description:   data.description                  || "",
          region:        data.region                       || "",
          type:          data.type                         || "",
          latitude:      data.location?.latitude?.toString() || "",
          longitude:     data.location?.longitude?.toString() || "",
          safetyStatus:  data.safety?.status               || "safe",
          safetyMessage: data.safety?.message              || "",
        }
      : {
          name: "", description: "", region: "", type: "",
          latitude: "", longitude: "", safetyStatus: "safe", safetyMessage: "",
        };

  const { register, handleSubmit, control, reset, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    mode: "onChange",
    defaultValues: defaultValues(editData),
  });

  const [imageFile, setImageFile]       = useState(null);
  const [imagePreview, setImagePreview] = useState(editData?.mainImage || null);
  const [imageError, setImageError]     = useState("");
  const fileInputRef = useRef(null);

  // Sync form when sheet opens or editData changes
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
    const ok = ["image/jpeg","image/png","image/gif","image/webp"].includes(file.type);
    if (!ok)                           { setImageError("Only JPG, PNG, GIF, WEBP allowed"); return; }
    if (file.size > 10 * 1024 * 1024) { setImageError("Image must be less than 10 MB");    return; }
    setImageError("");
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleFormSubmit = (data) => {
    if (!isEdit && !imageFile) { setImageError("Main image is required"); return; }

    const formData = new FormData();

    // Always include all non-empty fields (including safety fields)
    Object.entries(data).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        formData.append(key, value);
      }
    });

    if (imageFile) formData.append("image", imageFile);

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
            {isEdit ? "Edit Place" : "Add New Place"}
          </SheetTitle>
          <SheetDescription className="text-muted text-xs">
            {isEdit
              ? "All changes including safety info are saved when you click Update."
              : "Fill in the details to create a new place for tourists."}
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
                imagePreview ? "h-40 border-[var(--border)]" : "h-28 border-[var(--border)]"
              )}
            >
              {imagePreview ? (
                <div className="relative w-full h-full group">
                  <img src={imagePreview} alt="preview" className="w-full h-full object-cover" />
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
                  <span className="text-[11px] opacity-60">JPG, PNG, WEBP · max 10 MB</span>
                </div>
              )}
            </div>
            <input ref={fileInputRef} type="file"
              accept="image/jpeg,image/png,image/gif,image/webp"
              onChange={handleImageSelect} className="hidden" />
            {imageError && <p className="text-red-500 text-xs mt-1">{imageError}</p>}
          </div>

          {/* ── Basic info ── */}
          <SectionLabel>Basic Information</SectionLabel>

          <div>
            <Label className="text-xs font-medium text-theme">Name <span className="text-red-500">*</span></Label>
            <div className="relative mt-1">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted pointer-events-none" />
              <Input {...register("name")} placeholder="e.g. Saif ul Malook Lake"
                className={cn(FIELD, "pl-9 h-9")} />
            </div>
            <FieldError message={errors.name?.message} />
          </div>

          <div>
            <Label className="text-xs font-medium text-theme">Description</Label>
            <Textarea {...register("description")} placeholder="Describe this place for tourists…"
              className={cn(FIELD, "mt-1 resize-none min-h-[70px] text-xs")} />
            <FieldError message={errors.description?.message} />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <Label className="text-xs font-medium text-theme">Region <span className="text-red-500">*</span></Label>
              <Controller control={control} name="region" render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger className={cn(FIELD, "mt-1 h-9 w-full")}>
                    <SelectValue placeholder="Select" />
                  </SelectTrigger>
                  <SelectContent className="bg-[var(--bg)] border-[var(--border)]">
                    {REGIONS.map((r) => (
                      <SelectItem key={r.id} value={r.id}
                        className="text-theme cursor-pointer text-sm focus:bg-[var(--primary)] focus:text-white">
                        {r.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )} />
              <FieldError message={errors.region?.message} />
            </div>

            <div>
              <Label className="text-xs font-medium text-theme">Type</Label>
              <Controller control={control} name="type" render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger className={cn(FIELD, "mt-1 h-9 w-full")}>
                    <SelectValue placeholder="Select" />
                  </SelectTrigger>
                  <SelectContent className="bg-[var(--bg)] border-[var(--border)]">
                    {PLACE_TYPES.map((t) => (
                      <SelectItem key={t.id} value={t.id}
                        className="text-theme cursor-pointer text-sm focus:bg-[var(--primary)] focus:text-white">
                        {t.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )} />
            </div>
          </div>

          {/* ── Coordinates ── */}
          <SectionLabel>GPS Coordinates</SectionLabel>

          {/* Hint about valid area */}
          <div className="flex items-start gap-1.5 text-xs text-muted bg-blue-50 border border-blue-100 rounded-lg px-2.5 py-2">
            <Info className="w-3.5 h-3.5 text-blue-500 flex-shrink-0 mt-0.5" />
            <span>Must be within Mansehra district (Lat 34.2–35.2°, Lon 73.1–74.0°)</span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <Label className="text-xs font-medium text-theme">Latitude <span className="text-red-500">*</span></Label>
              <Input {...register("latitude")} placeholder="34.87" className={cn(FIELD, "mt-1 h-9")} />
              <FieldError message={errors.latitude?.message} />
            </div>
            <div>
              <Label className="text-xs font-medium text-theme">Longitude <span className="text-red-500">*</span></Label>
              <Input {...register("longitude")} placeholder="73.69" className={cn(FIELD, "mt-1 h-9")} />
              <FieldError message={errors.longitude?.message} />
            </div>
          </div>

          {/* ── Safety ── */}
          <SectionLabel>Safety Information</SectionLabel>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <Label className="text-xs font-medium text-theme">Status</Label>
              <Controller control={control} name="safetyStatus" render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger className={cn(FIELD, "mt-1 h-9 w-full")}>
                    <SelectValue placeholder="Select" />
                  </SelectTrigger>
                  <SelectContent className="bg-[var(--bg)] border-[var(--border)]">
                    {SAFETY_STATUSES.map((s) => (
                      <SelectItem key={s.id} value={s.id}
                        className={cn(
                          "cursor-pointer text-sm focus:bg-[var(--primary)] focus:text-white",
                          s.id === "safe"    && "text-green-600",
                          s.id === "caution" && "text-amber-600",
                          s.id === "danger"  && "text-red-600",
                        )}>
                        {s.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )} />
            </div>
          </div>

          <div>
            <Label className="text-xs font-medium text-theme">Safety Message</Label>
            <Textarea
              {...register("safetyMessage")}
              placeholder="e.g. Road conditions may be slippery due to rainfall…"
              className={cn(FIELD, "mt-1 resize-none min-h-[60px] text-xs")}
            />
            <FieldError message={errors.safetyMessage?.message} />
          </div>

          {/* ── Actions ── */}
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="outline"
              className="flex-1 h-9 border-[var(--border)] text-theme text-sm"
              onClick={() => onOpenChange(false)} disabled={isLoading}>
              Cancel
            </Button>
            <Button type="submit"
              className="flex-1 h-9 font-semibold text-sm"
              style={{ background: "var(--primary)" }}
              disabled={isLoading || (!isEdit && !imageFile)}>
              {isLoading
                ? <span className="flex items-center gap-2"><Loader2 className="w-4 h-4 animate-spin" />{isEdit ? "Saving…" : "Creating…"}</span>
                : isEdit ? "Save Changes" : "Add Place"}
            </Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
}