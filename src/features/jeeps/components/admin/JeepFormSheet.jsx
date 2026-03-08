// 






// src/features/jeeps/components/admin/JeepFormSheet.jsx
// The most complex part of the module:
// Create mode → choose DRIVER MODE:
//   "new"      → fill both jeep fields + driver fields in one form
//   "existing" → fill jeep fields + pick existing driver by ID
// Edit mode   → only jeep fields (driver cannot be changed from here)
//
// Backend routes:
//   POST /police/jeep/jeeps           → jeep + new driver (FormData with nested driver.*)
//   POST /police/jeep/jeeps/with-driver → jeep + driverId (FormData flat)
//   PATCH /police/jeep/jeeps/:id      → update jeep only (FormData flat, image optional)

import { useState, useRef, useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription,
} from "@/components/ui/sheet";
import { Input }    from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button }   from "@/components/ui/button";
import { Label }    from "@/components/ui/label";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  ImageIcon, Upload, Loader2, UserPlus, Users,
  Phone, CreditCard, MapPin, Car, Hash, User,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  createJeepWithNewDriverSchema,
  createJeepWithExistingDriverSchema,
  updateJeepSchema,
} from "../../validations/jeep.validation";
import { REGIONS, VEHICLE_TYPES } from "../../config/jeepFormConfig";

// ── Small helpers ─────────────────────────────────────────────────────────────
function SectionLabel({ children }) {
  return (
    <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted mt-3 mb-1.5">
      {children}
    </p>
  );
}

function FieldError({ message }) {
  if (!message) return null;
  return <p className="text-red-500 text-xs mt-0.5">{message}</p>;
}

const FIELD = "bg-card border-[var(--border)] text-theme placeholder:text-muted focus:border-[var(--primary)]";

// ── Create form — new driver mode ────────────────────────────────────────────
function NewDriverForm({ onSubmit, isLoading, onClose, imageFile, setImageFile }) {
  const fileInputRef = useRef(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [imageError,   setImageError]   = useState("");

  const {
    register, control, handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(createJeepWithNewDriverSchema),
    defaultValues: {
      name: "", description: "", region: "", jeepNumber: "",
      vehicleType: "", capacity: "",
      driver: { fullName: "", cnic: "", phone: "", address: "" },
    },
  });

  const handleImageSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const ok = ["image/jpeg","image/png","image/gif","image/webp"].includes(file.type);
    if (!ok)                            { setImageError("Only JPG, PNG, GIF, WEBP allowed"); return; }
    if (file.size > 10 * 1024 * 1024)  { setImageError("Max 10 MB"); return; }
    setImageError("");
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleFormSubmit = (data) => {
    if (!imageFile) { setImageError("Jeep image is required"); return; }

    const formData = new FormData();
    if (imageFile) formData.append("image", imageFile);

    // Jeep fields
    formData.append("name",       data.name);
    formData.append("region",     data.region);
    formData.append("jeepNumber", data.jeepNumber);
    formData.append("capacity",   data.capacity);
    if (data.description) formData.append("description", data.description);
    if (data.vehicleType) formData.append("vehicleType", data.vehicleType);

    // Driver fields — nested as driver.fullName, driver.cnic etc (backend reads req.body.driver)
    formData.append("driver[fullName]", data.driver.fullName);
    formData.append("driver[cnic]",     data.driver.cnic);
    formData.append("driver[phone]",    data.driver.phone);
    if (data.driver.address) formData.append("driver[address]", data.driver.address);

    onSubmit(formData, "new");
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-1 pb-6">

      {/* Image */}
      <SectionLabel>Jeep Image *</SectionLabel>
      <div
        onClick={() => fileInputRef.current?.click()}
        className={cn(
          "border-2 border-dashed rounded-xl overflow-hidden cursor-pointer transition-colors hover:border-[var(--primary)]",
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
      <input ref={fileInputRef} type="file" accept="image/jpeg,image/png,image/gif,image/webp"
        onChange={handleImageSelect} className="hidden" />
      {imageError && <p className="text-red-500 text-xs mt-1">{imageError}</p>}

      {/* Jeep info */}
      <SectionLabel>Jeep Information</SectionLabel>

      <div>
        <Label className="text-xs font-medium text-theme">Jeep Name *</Label>
        <div className="relative mt-1">
          <Car className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted pointer-events-none" />
          <Input {...register("name")} placeholder="e.g. Mountain Explorer"
            className={cn(FIELD, "pl-9 h-9")} />
        </div>
        <FieldError message={errors.name?.message} />
      </div>

      <div className="grid grid-cols-2 gap-2 mt-2">
        <div>
          <Label className="text-xs font-medium text-theme">Region *</Label>
          <Controller control={control} name="region" render={({ field }) => (
            <Select value={field.value} onValueChange={field.onChange}>
              <SelectTrigger className={cn(FIELD, "mt-1 h-9 w-full")}>
                <SelectValue placeholder="Select region" />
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
          <Label className="text-xs font-medium text-theme">Vehicle Type</Label>
          <Controller control={control} name="vehicleType" render={({ field }) => (
            <Select value={field.value} onValueChange={field.onChange}>
              <SelectTrigger className={cn(FIELD, "mt-1 h-9 w-full")}>
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent className="bg-[var(--bg)] border-[var(--border)]">
                {VEHICLE_TYPES.map((v) => (
                  <SelectItem key={v.id} value={v.id}
                    className="text-theme cursor-pointer text-sm focus:bg-[var(--primary)] focus:text-white">
                    {v.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 mt-2">
        <div>
          <Label className="text-xs font-medium text-theme">Jeep Number *</Label>
          <div className="relative mt-1">
            <Hash className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted pointer-events-none" />
            <Input {...register("jeepNumber")} placeholder="e.g. KG-1234"
              className={cn(FIELD, "pl-9 h-9")} />
          </div>
          <FieldError message={errors.jeepNumber?.message} />
        </div>

        <div>
          <Label className="text-xs font-medium text-theme">Seat Capacity *</Label>
          <div className="relative mt-1">
            <Users className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted pointer-events-none" />
            <Input {...register("capacity")} type="number" min={1} max={50} placeholder="e.g. 6"
              className={cn(FIELD, "pl-9 h-9")} />
          </div>
          <FieldError message={errors.capacity?.message} />
        </div>
      </div>

      <div>
        <Label className="text-xs font-medium text-theme">Description</Label>
        <Textarea {...register("description")} placeholder="Describe the jeep, condition, features…"
          className={cn(FIELD, "mt-1 resize-none min-h-[60px] text-xs")} />
      </div>

      {/* Driver info */}
      <div className="mt-2 p-3 rounded-xl border border-[var(--border)] bg-[var(--primary)]/5">
        <div className="flex items-center gap-1.5 mb-2">
          <UserPlus className="w-3.5 h-3.5 text-[var(--primary)]" />
          <p className="text-xs font-semibold text-[var(--primary)]">Driver Information</p>
          <span className="text-[10px] text-muted ml-1">(CNIC checked — reuses existing if found)</span>
        </div>

        <div>
          <Label className="text-xs font-medium text-theme">Full Name *</Label>
          <div className="relative mt-1">
            <User className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted pointer-events-none" />
            <Input {...register("driver.fullName")} placeholder="e.g. Ahmad Khan"
              className={cn(FIELD, "pl-9 h-9")} />
          </div>
          <FieldError message={errors.driver?.fullName?.message} />
        </div>

        <div className="grid grid-cols-2 gap-2 mt-2">
          <div>
            <Label className="text-xs font-medium text-theme">CNIC *</Label>
            <div className="relative mt-1">
              <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted pointer-events-none" />
              <Input {...register("driver.cnic")} placeholder="35201-1234567-1"
                className={cn(FIELD, "pl-9 h-9 font-mono text-xs")} />
            </div>
            <FieldError message={errors.driver?.cnic?.message} />
          </div>

          <div>
            <Label className="text-xs font-medium text-theme">Phone *</Label>
            <div className="relative mt-1">
              <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted pointer-events-none" />
              <Input {...register("driver.phone")} placeholder="03001234567"
                className={cn(FIELD, "pl-9 h-9")} />
            </div>
            <FieldError message={errors.driver?.phone?.message} />
          </div>
        </div>

        <div className="mt-2">
          <Label className="text-xs font-medium text-theme">Address</Label>
          <div className="relative mt-1">
            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted pointer-events-none" />
            <Input {...register("driver.address")} placeholder="e.g. Kaghan Valley"
              className={cn(FIELD, "pl-9 h-9")} />
          </div>
        </div>
      </div>

      <div className="flex gap-2 mt-4">
        <Button type="button" variant="outline" onClick={onClose}
          className="flex-1 h-9 border-[var(--border)] text-theme">Cancel</Button>
        <Button type="submit" disabled={isLoading} className="flex-1 h-9 bg-[var(--primary)] text-white">
          {isLoading ? <><Loader2 className="w-4 h-4 animate-spin mr-2" />Creating…</> : "Create Jeep"}
        </Button>
      </div>
    </form>
  );
}

// ── Create form — existing driver mode ──────────────────────────────────────
function ExistingDriverForm({ onSubmit, isLoading, onClose, imageFile, setImageFile, lockedDriverId = null }) {
  const fileInputRef = useRef(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [imageError,   setImageError]   = useState("");

  const {
    register, control, handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(createJeepWithExistingDriverSchema),
    defaultValues: {
      name: "", description: "", region: "", jeepNumber: "",
      vehicleType: "", capacity: "",
      driverId: lockedDriverId ? String(lockedDriverId) : "",
    },
  });

  const handleImageSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const ok = ["image/jpeg","image/png","image/gif","image/webp"].includes(file.type);
    if (!ok)                            { setImageError("Only JPG, PNG, GIF, WEBP allowed"); return; }
    if (file.size > 10 * 1024 * 1024)  { setImageError("Max 10 MB"); return; }
    setImageError("");
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleFormSubmit = (data) => {
    if (!imageFile) { setImageError("Jeep image is required"); return; }

    const formData = new FormData();
    if (imageFile) formData.append("image", imageFile);

    formData.append("name",       data.name);
    formData.append("region",     data.region);
    formData.append("jeepNumber", data.jeepNumber);
    formData.append("capacity",   data.capacity);
    formData.append("driverId",   data.driverId);
    if (data.description) formData.append("description", data.description);
    if (data.vehicleType) formData.append("vehicleType", data.vehicleType);

    onSubmit(formData, "existing");
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-1 pb-6">

      {/* Image */}
      <SectionLabel>Jeep Image *</SectionLabel>
      <div
        onClick={() => fileInputRef.current?.click()}
        className={cn(
          "border-2 border-dashed rounded-xl overflow-hidden cursor-pointer transition-colors hover:border-[var(--primary)]",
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
      <input ref={fileInputRef} type="file" accept="image/jpeg,image/png,image/gif,image/webp"
        onChange={handleImageSelect} className="hidden" />
      {imageError && <p className="text-red-500 text-xs mt-1">{imageError}</p>}

      {/* Jeep info */}
      <SectionLabel>Jeep Information</SectionLabel>

      <div>
        <Label className="text-xs font-medium text-theme">Jeep Name *</Label>
        <div className="relative mt-1">
          <Car className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted pointer-events-none" />
          <Input {...register("name")} placeholder="e.g. Mountain Explorer"
            className={cn(FIELD, "pl-9 h-9")} />
        </div>
        <FieldError message={errors.name?.message} />
      </div>

      <div className="grid grid-cols-2 gap-2 mt-2">
        <div>
          <Label className="text-xs font-medium text-theme">Region *</Label>
          <Controller control={control} name="region" render={({ field }) => (
            <Select value={field.value} onValueChange={field.onChange}>
              <SelectTrigger className={cn(FIELD, "mt-1 h-9 w-full")}>
                <SelectValue placeholder="Select region" />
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
          <Label className="text-xs font-medium text-theme">Vehicle Type</Label>
          <Controller control={control} name="vehicleType" render={({ field }) => (
            <Select value={field.value} onValueChange={field.onChange}>
              <SelectTrigger className={cn(FIELD, "mt-1 h-9 w-full")}>
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent className="bg-[var(--bg)] border-[var(--border)]">
                {VEHICLE_TYPES.map((v) => (
                  <SelectItem key={v.id} value={v.id}
                    className="text-theme cursor-pointer text-sm focus:bg-[var(--primary)] focus:text-white">
                    {v.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 mt-2">
        <div>
          <Label className="text-xs font-medium text-theme">Jeep Number *</Label>
          <div className="relative mt-1">
            <Hash className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted pointer-events-none" />
            <Input {...register("jeepNumber")} placeholder="e.g. KG-1234"
              className={cn(FIELD, "pl-9 h-9")} />
          </div>
          <FieldError message={errors.jeepNumber?.message} />
        </div>
        <div>
          <Label className="text-xs font-medium text-theme">Seat Capacity *</Label>
          <div className="relative mt-1">
            <Users className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted pointer-events-none" />
            <Input {...register("capacity")} type="number" min={1} max={50} placeholder="e.g. 6"
              className={cn(FIELD, "pl-9 h-9")} />
          </div>
          <FieldError message={errors.capacity?.message} />
        </div>
      </div>

      <div>
        <Label className="text-xs font-medium text-theme">Description</Label>
        <Textarea {...register("description")} placeholder="Describe the jeep…"
          className={cn(FIELD, "mt-1 resize-none min-h-[60px] text-xs")} />
      </div>

      {/* Driver ID input — locked when opened from a driver detail page */}
      <div className="mt-2 p-3 rounded-xl border border-[var(--border)] bg-[var(--primary)]/5">
        <div className="flex items-center gap-1.5 mb-2">
          <Users className="w-3.5 h-3.5 text-[var(--primary)]" />
          <p className="text-xs font-semibold text-[var(--primary)]">Assigned Driver</p>
        </div>

        {lockedDriverId ? (
          /* Locked state — driver pre-assigned, shown as a read-only badge */
          <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-emerald-50 border border-emerald-200">
            <User className="w-4 h-4 text-emerald-600 shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-emerald-700">Driver ID: {lockedDriverId}</p>
              <p className="text-[10px] text-emerald-600">Pre-assigned from driver profile</p>
            </div>
          </div>
        ) : (
          /* Manual input — opened from the jeeps list */
          <>
            <Label className="text-xs font-medium text-theme">Driver ID *</Label>
            <div className="relative mt-1">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted pointer-events-none" />
              <Input {...register("driverId")} type="number" min={1} placeholder="Enter driver ID"
                className={cn(FIELD, "pl-9 h-9")} />
            </div>
            <FieldError message={errors.driverId?.message} />
            <p className="text-[10px] text-muted mt-1">
              Find driver IDs in the Drivers section. Only active drivers can be assigned.
            </p>
          </>
        )}
      </div>

      <div className="flex gap-2 mt-4">
        <Button type="button" variant="outline" onClick={onClose}
          className="flex-1 h-9 border-[var(--border)] text-theme">Cancel</Button>
        <Button type="submit" disabled={isLoading} className="flex-1 h-9 bg-[var(--primary)] text-white">
          {isLoading ? <><Loader2 className="w-4 h-4 animate-spin mr-2" />Creating…</> : "Create Jeep"}
        </Button>
      </div>
    </form>
  );
}

// ── Edit form ─────────────────────────────────────────────────────────────────
function EditJeepForm({ jeep, onSubmit, isLoading, onClose }) {
  const fileInputRef = useRef(null);
  const [imageFile,    setImageFile]    = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [imageError,   setImageError]   = useState("");

  const {
    register, control, handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(updateJeepSchema),
    defaultValues: {
      name:        jeep?.name        || "",
      description: jeep?.description || "",
      region:      jeep?.region      || "",
      jeepNumber:  jeep?.vehicle?.jeepNumber  || "",
      vehicleType: jeep?.vehicle?.vehicleType || "",
      capacity:    String(jeep?.vehicle?.capacity || jeep?.capacity || ""),
    },
  });

  const handleImageSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const ok = ["image/jpeg","image/png","image/gif","image/webp"].includes(file.type);
    if (!ok)                            { setImageError("Only JPG, PNG, GIF, WEBP allowed"); return; }
    if (file.size > 10 * 1024 * 1024)  { setImageError("Max 10 MB"); return; }
    setImageError("");
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleFormSubmit = (data) => {
    const formData = new FormData();
    if (imageFile) formData.append("image", imageFile);
    if (data.name)        formData.append("name",        data.name);
    if (data.description) formData.append("description", data.description);
    if (data.region)      formData.append("region",      data.region);
    if (data.jeepNumber)  formData.append("jeepNumber",  data.jeepNumber);
    if (data.vehicleType) formData.append("vehicleType", data.vehicleType);
    if (data.capacity)    formData.append("capacity",    data.capacity);
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-1 pb-6">
      {/* Image */}
      <SectionLabel>Jeep Image <span className="text-muted font-normal normal-case">(leave blank to keep current)</span></SectionLabel>
      <div
        onClick={() => fileInputRef.current?.click()}
        className={cn(
          "border-2 border-dashed rounded-xl overflow-hidden cursor-pointer transition-colors hover:border-[var(--primary)]",
          imagePreview || jeep?.mainImage ? "h-40 border-[var(--border)]" : "h-28 border-[var(--border)]"
        )}
      >
        {(imagePreview || jeep?.mainImage) ? (
          <div className="relative w-full h-full group">
            <img src={imagePreview ?? jeep.mainImage} alt="preview" className="w-full h-full object-cover" />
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
            <span className="text-xs">Click to upload new image</span>
          </div>
        )}
      </div>
      <input ref={fileInputRef} type="file" accept="image/jpeg,image/png,image/gif,image/webp"
        onChange={handleImageSelect} className="hidden" />
      {imageError && <p className="text-red-500 text-xs mt-1">{imageError}</p>}

      <SectionLabel>Jeep Information</SectionLabel>

      <div>
        <Label className="text-xs font-medium text-theme">Jeep Name</Label>
        <div className="relative mt-1">
          <Car className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted pointer-events-none" />
          <Input {...register("name")} className={cn(FIELD, "pl-9 h-9")} />
        </div>
        <FieldError message={errors.name?.message} />
      </div>

      <div className="grid grid-cols-2 gap-2 mt-2">
        <div>
          <Label className="text-xs font-medium text-theme">Region</Label>
          <Controller control={control} name="region" render={({ field }) => (
            <Select value={field.value} onValueChange={field.onChange}>
              <SelectTrigger className={cn(FIELD, "mt-1 h-9 w-full")}>
                <SelectValue placeholder="Select region" />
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
        </div>

        <div>
          <Label className="text-xs font-medium text-theme">Vehicle Type</Label>
          <Controller control={control} name="vehicleType" render={({ field }) => (
            <Select value={field.value} onValueChange={field.onChange}>
              <SelectTrigger className={cn(FIELD, "mt-1 h-9 w-full")}>
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent className="bg-[var(--bg)] border-[var(--border)]">
                {VEHICLE_TYPES.map((v) => (
                  <SelectItem key={v.id} value={v.id}
                    className="text-theme cursor-pointer text-sm focus:bg-[var(--primary)] focus:text-white">
                    {v.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 mt-2">
        <div>
          <Label className="text-xs font-medium text-theme">Jeep Number</Label>
          <div className="relative mt-1">
            <Hash className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted pointer-events-none" />
            <Input {...register("jeepNumber")} className={cn(FIELD, "pl-9 h-9")} />
          </div>
          <FieldError message={errors.jeepNumber?.message} />
        </div>
        <div>
          <Label className="text-xs font-medium text-theme">Seat Capacity</Label>
          <div className="relative mt-1">
            <Users className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted pointer-events-none" />
            <Input {...register("capacity")} type="number" min={1} max={50}
              className={cn(FIELD, "pl-9 h-9")} />
          </div>
          <FieldError message={errors.capacity?.message} />
        </div>
      </div>

      <div>
        <Label className="text-xs font-medium text-theme">Description</Label>
        <Textarea {...register("description")}
          className={cn(FIELD, "mt-1 resize-none min-h-[60px] text-xs")} />
      </div>

      {/* Driver info banner — read only for edit */}
      {jeep?.driver && (
        <div className="mt-2 p-3 rounded-xl border border-[var(--border)] bg-[var(--border)]/30">
          <p className="text-[10px] text-muted uppercase tracking-wide mb-1">Current Driver (cannot change here)</p>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-[var(--primary)]/10 flex items-center justify-center">
              <User className="w-4 h-4 text-[var(--primary)]" />
            </div>
            <div>
              <p className="text-sm font-medium text-theme">{jeep.driver.name}</p>
              <p className="text-xs text-muted">{jeep.driver.phone}</p>
            </div>
          </div>
          <p className="text-[10px] text-muted mt-1.5">To change driver, delete this jeep and create a new one.</p>
        </div>
      )}

      <div className="flex gap-2 mt-4">
        <Button type="button" variant="outline" onClick={onClose}
          className="flex-1 h-9 border-[var(--border)] text-theme">Cancel</Button>
        <Button type="submit" disabled={isLoading} className="flex-1 h-9 bg-[var(--primary)] text-white">
          {isLoading ? <><Loader2 className="w-4 h-4 animate-spin mr-2" />Saving…</> : "Save Changes"}
        </Button>
      </div>
    </form>
  );
}

// ── Main JeepFormSheet export ────────────────────────────────────────────────
export default function JeepFormSheet({
  open, onOpenChange,
  jeep = null,              // if provided → edit mode
  onSubmit,                 // (formData, mode) => void — mode: "new" | "existing" | "edit"
  isLoading = false,
  lockedDriverId = null,    // if provided → skip "New Driver" tab, pre-fill driverId, show driver badge
}) {
  const isEdit = Boolean(jeep);
  // If a driver is locked (opened from driver detail page), force "existing" mode
  const [driverMode, setDriverMode] = useState(lockedDriverId ? "existing" : "new");
  const [imageFile, setImageFile] = useState(null);

  // Sync mode if lockedDriverId prop changes
  useEffect(() => {
    setDriverMode(lockedDriverId ? "existing" : "new");
  }, [lockedDriverId]);

  // Reset when sheet closes
  useEffect(() => {
    if (!open) {
      setImageFile(null);
      if (!lockedDriverId) setDriverMode("new");
    }
  }, [open, lockedDriverId]);

  const handleClose = () => onOpenChange(false);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="w-full sm:max-w-md overflow-y-auto bg-[var(--bg)] border-[var(--border)]"
      >
        <SheetHeader className="mb-3">
          <SheetTitle className="text-theme font-heading">
            {isEdit ? "Edit Jeep" : "Add New Jeep"}
          </SheetTitle>
          <SheetDescription className="text-muted text-xs">
            {isEdit
              ? "Update jeep details. Driver cannot be changed."
              : lockedDriverId
                ? "Fill in jeep details. Driver is pre-assigned."
                : "Fill in jeep details and assign a driver."}
          </SheetDescription>
        </SheetHeader>

        {/* Driver mode tabs — only show when NOT locked to a specific driver */}
        {!isEdit && !lockedDriverId && (
          <div className="mb-4">
            <p className="text-[10px] font-bold uppercase tracking-wider text-muted mb-1.5">Driver Mode</p>
            <Tabs value={driverMode} onValueChange={setDriverMode} className="w-full">
              <TabsList className="grid grid-cols-2 w-full h-9 bg-[var(--border)]/40">
                <TabsTrigger value="new" className="text-xs data-[state=active]:bg-[var(--primary)] data-[state=active]:text-white">
                  <UserPlus className="w-3.5 h-3.5 mr-1.5" />
                  New Driver
                </TabsTrigger>
                <TabsTrigger value="existing" className="text-xs data-[state=active]:bg-[var(--primary)] data-[state=active]:text-white">
                  <Users className="w-3.5 h-3.5 mr-1.5" />
                  Existing Driver
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
        )}

        {isEdit ? (
          <EditJeepForm
            jeep={jeep}
            onSubmit={(formData) => onSubmit(formData, "edit")}
            isLoading={isLoading}
            onClose={handleClose}
          />
        ) : driverMode === "new" ? (
          <NewDriverForm
            onSubmit={onSubmit}
            isLoading={isLoading}
            onClose={handleClose}
            imageFile={imageFile}
            setImageFile={setImageFile}
          />
        ) : (
          <ExistingDriverForm
            onSubmit={onSubmit}
            isLoading={isLoading}
            onClose={handleClose}
            imageFile={imageFile}
            setImageFile={setImageFile}
            lockedDriverId={lockedDriverId}   // pre-fills + locks the driverId field
          />
        )}
      </SheetContent>
    </Sheet>
  );
}