// src/features/places/components/admin/SafetyStatusDialog.jsx
import { useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Shield } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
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
import { safetyStatusSchema } from "../../validations/place.validation";
import { SAFETY_STATUSES } from "../../config/placeFormConfig";

const STATUS_COLORS = {
  safe: "text-green-600",
  caution: "text-amber-600",
  danger: "text-red-600",
};

export default function SafetyStatusDialog({
  open,
  onOpenChange,
  onSubmit,
  isLoading,
  placeName,
  currentStatus,
  currentMessage = "",
}) {
  const {
    handleSubmit,
    control,
    register,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(safetyStatusSchema),
    defaultValues: {
      safetyStatus: currentStatus || "safe",
      safetyMessage: currentMessage || "",
    },
  });

  // Re-sync defaults when the dialog opens with new data
  useEffect(() => {
    if (open) {
      reset({
        safetyStatus: currentStatus || "safe",
        safetyMessage: currentMessage || "",
      });
    }
  }, [open, currentStatus, currentMessage, reset]);

  const fieldClass =
    "bg-card border-[var(--border)] text-theme placeholder:text-muted focus:border-[var(--primary)] transition-colors text-sm";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-[var(--bg)] border-[var(--border)] sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-theme font-heading flex items-center gap-2">
            <Shield className="w-5 h-5 text-[var(--primary)]" />
            Update Safety Status
          </DialogTitle>
          <DialogDescription className="text-muted text-sm">
            {placeName && (
              <span className="font-medium text-theme">"{placeName}"</span>
            )}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 mt-1">
          <div className="space-y-1.5">
            <Label className="text-theme text-sm font-medium">
              Safety Status
            </Label>
            <Controller
              control={control}
              name="safetyStatus"
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger className={cn(fieldClass, "w-full")}>
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent className="bg-[var(--bg)] border-[var(--border)]">
                    {SAFETY_STATUSES.map((s) => (
                      <SelectItem
                        key={s.id}
                        value={s.id}
                        className={cn(
                          "cursor-pointer focus:bg-[var(--primary)] focus:text-white",
                          STATUS_COLORS[s.id],
                        )}
                      >
                        {s.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            {errors.safetyStatus && (
              <p className="text-red-500 text-xs">
                {errors.safetyStatus.message}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label className="text-theme text-sm font-medium">
              Safety Message{" "}
              <span className="text-muted font-normal">(optional)</span>
            </Label>
            <Textarea
              {...register("safetyMessage")}
              placeholder="e.g. Heavy rainfall expected. Road conditions may be slippery."
              className={cn(fieldClass, "resize-none min-h-[90px]")}
            />
            {errors.safetyMessage && (
              <p className="text-red-500 text-xs">
                {errors.safetyMessage.message}
              </p>
            )}
          </div>

          <div className="flex gap-3 pt-1">
            <Button
              type="button"
              variant="outline"
              className="flex-1 border-[var(--border)] text-theme"
              onClick={() => onOpenChange(false)}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="flex-1 font-semibold"
              style={{ background: "var(--primary)" }}
              disabled={isLoading}
            >
              {isLoading ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Updating…
                </span>
              ) : (
                "Update Status"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
