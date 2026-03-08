// src/features/lostFound/components/ReportFormSheet.jsx
// Shared create form for BOTH lost and found reports.
// type="lost" shows lostLocation + lostDate
// type="found" shows foundLocation + foundDate + currentLocation
import { useState, useRef } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ImageIcon,
  Upload,
  Loader2,
  MapPin,
  Calendar,
  Phone,
  Mail,
  FileText,
  Tag,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ITEM_CATEGORIES } from "../config/lostFoundConfig";
import {
  createLostReportSchema,
  createFoundReportSchema,
} from "../validations/lostFound.validation";

function FieldError({ message }) {
  if (!message) return null;
  return <p className="text-red-500 text-xs mt-0.5">{message}</p>;
}

function SectionLabel({ children }) {
  return (
    <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted mt-3 mb-1.5">
      {children}
    </p>
  );
}

const FIELD =
  "bg-card border-[var(--border)] text-theme placeholder:text-muted focus:border-[var(--primary)]";

export default function ReportFormSheet({
  open,
  onOpenChange,
  type = "lost", // "lost" | "found"
  onSubmit, // async (formData) => void
  isLoading = false,
}) {
  const fileInputRef = useRef(null);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [imageError, setImageError] = useState("");

  const schema =
    type === "lost" ? createLostReportSchema : createFoundReportSchema;

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      itemCategory: "",
      itemName: "",
      description: "",
      lostLocation: "",
      foundLocation: "",
      currentLocation: "",
      lostDate: "",
      foundDate: "",
      contactPhone: "",
      contactEmail: "",
      latitude: "",
      longitude: "",
    },
  });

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
    if (file.size > 5 * 1024 * 1024) {
      setImageError("Max 5 MB");
      return;
    }
    setImageError("");
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleClose = () => {
    onOpenChange(false);
    reset();
    setImageFile(null);
    setImagePreview(null);
    setImageError("");
  };

  const handleFormSubmit = (data) => {
    const formData = new FormData();
    if (imageFile) formData.append("image", imageFile);

    Object.entries(data).forEach(([k, v]) => {
      if (v !== "" && v != null) formData.append(k, v);
    });

    onSubmit(formData);
  };

  const isLost = type === "lost";
  const isFound = type === "found";

  return (
    <Sheet open={open} onOpenChange={handleClose}>
      <SheetContent
        side="right"
        className="w-full sm:max-w-md overflow-y-auto bg-[var(--bg)] border-[var(--border)]"
      >
        <SheetHeader className="mb-3">
          <SheetTitle className="text-theme font-heading">
            {isLost ? "Report Lost Item" : "Report Found Item"}
          </SheetTitle>
          <SheetDescription className="text-muted text-xs">
            {isLost
              ? "Submit a lost item report. Others can see it and claim if they found it."
              : "Submit a found item report. The owner can come forward and claim it."}
          </SheetDescription>
        </SheetHeader>

        <form
          onSubmit={handleSubmit(handleFormSubmit)}
          className="space-y-2 pb-8"
        >
          {/* ── Image ── */}
          <SectionLabel>
            Item Photo{" "}
            <span className="text-muted font-normal normal-case">
              (optional · max 5 MB)
            </span>
          </SectionLabel>
          <div
            onClick={() => fileInputRef.current?.click()}
            className={cn(
              "border-2 border-dashed rounded-xl overflow-hidden cursor-pointer transition-colors hover:border-[var(--primary)]",
              imagePreview
                ? "h-40 border-[var(--border)]"
                : "h-24 border-[var(--border)]",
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
                    Change photo
                  </div>
                </div>
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-muted gap-1">
                <ImageIcon className="w-7 h-7" />
                <span className="text-xs">Click to upload photo</span>
                <span className="text-[11px] opacity-60">JPG, PNG, WEBP</span>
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
          {imageError && <p className="text-red-500 text-xs">{imageError}</p>}

          {/* ── Item Info ── */}
          <SectionLabel>Item Information</SectionLabel>

          <div>
            <Label className="text-xs font-medium text-theme">Category *</Label>
            <Controller
              control={control}
              name="itemCategory"
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger className={cn(FIELD, "mt-1 h-9 w-full")}>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent className="bg-[var(--bg)] border-[var(--border)]">
                    {ITEM_CATEGORIES.map((c) => (
                      <SelectItem
                        key={c.id}
                        value={c.id}
                        className="text-theme cursor-pointer text-sm focus:bg-[var(--primary)] focus:text-white"
                      >
                        {c.icon} {c.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            <FieldError message={errors.itemCategory?.message} />
          </div>

          <div>
            <Label className="text-xs font-medium text-theme">
              Item Name *
            </Label>
            <div className="relative mt-1">
              <Tag className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted pointer-events-none" />
              <Input
                {...register("itemName")}
                placeholder="e.g. Black Leather Wallet"
                className={cn(FIELD, "pl-9 h-9")}
              />
            </div>
            <FieldError message={errors.itemName?.message} />
          </div>

          <div>
            <Label className="text-xs font-medium text-theme">
              Description *
            </Label>
            <Textarea
              {...register("description")}
              placeholder="Describe the item in detail — color, brand, contents, unique marks…"
              className={cn(FIELD, "mt-1 resize-none min-h-[80px] text-xs")}
            />
            <FieldError message={errors.description?.message} />
          </div>

          {/* ── Location & Date ── */}
          <SectionLabel>Location &amp; Date</SectionLabel>

          {isLost && (
            <div>
              <Label className="text-xs font-medium text-theme">
                Where did you lose it? *
              </Label>
              <div className="relative mt-1">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted pointer-events-none" />
                <Input
                  {...register("lostLocation")}
                  placeholder="e.g. Naran Lake, near the boat dock"
                  className={cn(FIELD, "pl-9 h-9")}
                />
              </div>
              <FieldError message={errors.lostLocation?.message} />
            </div>
          )}

          {isFound && (
            <>
              <div>
                <Label className="text-xs font-medium text-theme">
                  Where did you find it? *
                </Label>
                <div className="relative mt-1">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted pointer-events-none" />
                  <Input
                    {...register("foundLocation")}
                    placeholder="e.g. Near Naran Lake"
                    className={cn(FIELD, "pl-9 h-9")}
                  />
                </div>
                <FieldError message={errors.foundLocation?.message} />
              </div>

              <div>
                <Label className="text-xs font-medium text-theme">
                  Where is the item now? *
                </Label>
                <div className="relative mt-1">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted pointer-events-none" />
                  <Input
                    {...register("currentLocation")}
                    placeholder="e.g. Naran Police Station"
                    className={cn(FIELD, "pl-9 h-9")}
                  />
                </div>
                <FieldError message={errors.currentLocation?.message} />
              </div>
            </>
          )}

          <div>
            <Label className="text-xs font-medium text-theme">
              {isLost ? "When did you lose it?" : "When did you find it?"} *
            </Label>
            <div className="relative mt-1">
              <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted pointer-events-none" />
              <Input
                {...register(isLost ? "lostDate" : "foundDate")}
                type="date"
                max={new Date().toISOString().split("T")[0]}
                className={cn(FIELD, "pl-9 h-9")}
              />
            </div>
            <FieldError
              message={(isLost ? errors.lostDate : errors.foundDate)?.message}
            />
          </div>

          {/* ── Contact ── */}
          <SectionLabel>Contact Information</SectionLabel>

          <div>
            <Label className="text-xs font-medium text-theme">Phone *</Label>
            <div className="relative mt-1">
              <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted pointer-events-none" />
              <Input
                {...register("contactPhone")}
                placeholder="03001234567"
                className={cn(FIELD, "pl-9 h-9")}
              />
            </div>
            <FieldError message={errors.contactPhone?.message} />
          </div>

          <div>
            <Label className="text-xs font-medium text-theme">
              Email <span className="text-muted font-normal">(optional)</span>
            </Label>
            <div className="relative mt-1">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted pointer-events-none" />
              <Input
                {...register("contactEmail")}
                placeholder="you@email.com"
                type="email"
                className={cn(FIELD, "pl-9 h-9")}
              />
            </div>
            <FieldError message={errors.contactEmail?.message} />
          </div>

          {/* Disclaimer */}
          <div className="flex items-start gap-2 mt-3 p-3 rounded-xl bg-amber-50 border border-amber-200">
            <FileText className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
            <p className="text-[11px] text-amber-700 leading-relaxed">
              {isLost
                ? "Your contact info will only be visible to people who claim this item, and to police. Other users will only see the item details."
                : "Your contact info will only be visible to people who claim this item is theirs, and to police."}
            </p>
          </div>

          <div className="flex gap-2 mt-4">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              className="flex-1 h-9 border-[var(--border)] text-theme"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isLoading}
              className="flex-1 h-9 bg-[var(--primary)] text-white"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  Submitting…
                </>
              ) : isLost ? (
                "Submit Lost Report"
              ) : (
                "Submit Found Report"
              )}
            </Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
}
