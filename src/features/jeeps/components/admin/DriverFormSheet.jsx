// src/features/jeeps/components/admin/DriverFormSheet.jsx
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Phone, CreditCard, User, MapPin, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  createDriverSchema,
  updateDriverSchema,
} from "../../validations/jeep.validation";

function FieldError({ message }) {
  if (!message) return null;
  return <p className="text-red-500 text-xs mt-0.5">{message}</p>;
}

const FIELD =
  "bg-card border-[var(--border)] text-theme placeholder:text-muted focus:border-[var(--primary)]";

export default function DriverFormSheet({
  open,
  onOpenChange,
  driver = null, // if provided → edit mode
  onSubmit, // (body) => void
  isLoading = false,
}) {
  const isEdit = Boolean(driver);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(isEdit ? updateDriverSchema : createDriverSchema),
    defaultValues: {
      fullName: driver?.fullName || "",
      cnic: driver?.cnic || "",
      phone: driver?.phone || "",
      address: driver?.address || "",
    },
  });

  // Reset when driver prop changes (sheet reused for different drivers)
  useEffect(() => {
    reset({
      fullName: driver?.fullName || "",
      cnic: driver?.cnic || "",
      phone: driver?.phone || "",
      address: driver?.address || "",
    });
  }, [driver, reset]);

  // Reset when closed
  useEffect(() => {
    if (!open) reset({ fullName: "", cnic: "", phone: "", address: "" });
  }, [open, reset]);

  const handleFormSubmit = (data) => {
    // Only send non-empty fields for update
    const body = {};
    Object.entries(data).forEach(([k, v]) => {
      if (v !== "") body[k] = v;
    });
    onSubmit(body);
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="w-full sm:max-w-sm overflow-y-auto bg-[var(--bg)] border-[var(--border)]"
      >
        <SheetHeader className="mb-4">
          <SheetTitle className="text-theme font-heading">
            {isEdit ? "Edit Driver" : "Add New Driver"}
          </SheetTitle>
          <SheetDescription className="text-muted text-xs">
            {isEdit
              ? "Update driver information."
              : "Create a new driver. CNIC must be unique."}
          </SheetDescription>
        </SheetHeader>

        <form
          onSubmit={handleSubmit(handleFormSubmit)}
          className="space-y-3 pb-6"
        >
          <div>
            <Label className="text-xs font-medium text-theme">
              Full Name *
            </Label>
            <div className="relative mt-1">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted pointer-events-none" />
              <Input
                {...register("fullName")}
                placeholder="e.g. Ahmad Khan"
                className={cn(FIELD, "pl-9 h-9")}
              />
            </div>
            <FieldError message={errors.fullName?.message} />
          </div>

          <div>
            <Label className="text-xs font-medium text-theme">
              CNIC {!isEdit && "*"}
            </Label>
            <div className="relative mt-1">
              <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted pointer-events-none" />
              <Input
                {...register("cnic")}
                placeholder="35201-1234567-1"
                className={cn(FIELD, "pl-9 h-9 font-mono text-xs")}
              />
            </div>
            <FieldError message={errors.cnic?.message} />
            {isEdit && (
              <p className="text-[10px] text-muted mt-0.5">
                Leave blank to keep current CNIC.
              </p>
            )}
          </div>

          <div>
            <Label className="text-xs font-medium text-theme">
              Phone {!isEdit && "*"}
            </Label>
            <div className="relative mt-1">
              <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted pointer-events-none" />
              <Input
                {...register("phone")}
                placeholder="03001234567"
                className={cn(FIELD, "pl-9 h-9")}
              />
            </div>
            <FieldError message={errors.phone?.message} />
          </div>

          <div>
            <Label className="text-xs font-medium text-theme">Address</Label>
            <div className="relative mt-1">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted pointer-events-none" />
              <Input
                {...register("address")}
                placeholder="e.g. Kaghan Valley"
                className={cn(FIELD, "pl-9 h-9")}
              />
            </div>
          </div>

          <div className="flex gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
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
                  {isEdit ? "Saving…" : "Creating…"}
                </>
              ) : isEdit ? (
                "Save Changes"
              ) : (
                "Create Driver"
              )}
            </Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
}
