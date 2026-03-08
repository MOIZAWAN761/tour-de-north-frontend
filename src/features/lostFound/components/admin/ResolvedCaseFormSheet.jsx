// src/features/lostFound/components/admin/ResolvedCaseFormSheet.jsx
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
import { Loader2, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { resolvedCaseSchema } from "../../validations/lostFound.validation";
import { RESOLUTION_TYPES } from "../../config/lostFoundConfig";

function FieldError({ message }) {
  if (!message) return null;
  return <p className="text-red-500 text-xs mt-0.5">{message}</p>;
}

const FIELD =
  "bg-card border-[var(--border)] text-theme placeholder:text-muted focus:border-[var(--primary)]";

export default function ResolvedCaseFormSheet({
  open,
  onOpenChange,
  // Pre-fill either (or both) from context
  prefillLostReportId = "",
  prefillFoundReportId = "",
  lostItemName = "",
  foundItemName = "",
  onSubmit, // async (body) => void
  isLoading = false,
}) {
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(resolvedCaseSchema),
    defaultValues: {
      lostReportId: String(prefillLostReportId || ""),
      foundReportId: String(prefillFoundReportId || ""),
      resolutionType: "",
      resolutionNotes: "",
      verificationMethod: "",
    },
  });

  const handleClose = () => {
    onOpenChange(false);
    reset();
  };

  const handleFormSubmit = (data) => {
    const body = {
      resolutionType: data.resolutionType,
      ...(data.lostReportId && { lostReportId: parseInt(data.lostReportId) }),
      ...(data.foundReportId && {
        foundReportId: parseInt(data.foundReportId),
      }),
      ...(data.resolutionNotes && { resolutionNotes: data.resolutionNotes }),
      ...(data.verificationMethod && {
        verificationMethod: data.verificationMethod,
      }),
    };
    onSubmit(body);
  };

  return (
    <Sheet open={open} onOpenChange={handleClose}>
      <SheetContent
        side="right"
        className="w-full sm:max-w-md overflow-y-auto bg-[var(--bg)] border-[var(--border)]"
      >
        <SheetHeader className="mb-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            </div>
            <SheetTitle className="text-theme font-heading">
              Resolve Case
            </SheetTitle>
          </div>
          <SheetDescription className="text-muted text-xs">
            Mark this case as resolved. Both linked reports will be updated to
            "resolved" status.
          </SheetDescription>
        </SheetHeader>

        <form
          onSubmit={handleSubmit(handleFormSubmit)}
          className="space-y-3 pb-8"
        >
          {/* Linked reports */}
          <div className="p-3 rounded-xl border border-[var(--border)] bg-[var(--border)]/20 space-y-2">
            <p className="text-[10px] font-bold uppercase tracking-wide text-muted">
              Linked Reports
            </p>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label className="text-xs font-medium text-theme">
                  Lost Report ID
                </Label>
                <Input
                  {...register("lostReportId")}
                  type="number"
                  min={1}
                  placeholder="e.g. 123"
                  className={cn(FIELD, "mt-1 h-9")}
                  readOnly={!!prefillLostReportId}
                />
                <FieldError message={errors.lostReportId?.message} />
                {lostItemName && (
                  <p className="text-[11px] text-muted mt-0.5 truncate">
                    {lostItemName}
                  </p>
                )}
              </div>
              <div>
                <Label className="text-xs font-medium text-theme">
                  Found Report ID
                </Label>
                <Input
                  {...register("foundReportId")}
                  type="number"
                  min={1}
                  placeholder="e.g. 456"
                  className={cn(FIELD, "mt-1 h-9")}
                  readOnly={!!prefillFoundReportId}
                />
                {foundItemName && (
                  <p className="text-[11px] text-muted mt-0.5 truncate">
                    {foundItemName}
                  </p>
                )}
              </div>
            </div>
            <p className="text-[10px] text-amber-600">
              At least one report ID is required. Both reports will be marked
              resolved.
            </p>
          </div>

          {/* Resolution type */}
          <div>
            <Label className="text-xs font-medium text-theme">
              Resolution Type *
            </Label>
            <Controller
              control={control}
              name="resolutionType"
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger className={cn(FIELD, "mt-1 h-9 w-full")}>
                    <SelectValue placeholder="Select resolution type" />
                  </SelectTrigger>
                  <SelectContent className="bg-[var(--bg)] border-[var(--border)]">
                    {RESOLUTION_TYPES.map((r) => (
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
            <FieldError message={errors.resolutionType?.message} />
          </div>

          {/* Verification method */}
          <div>
            <Label className="text-xs font-medium text-theme">
              Verification Method{" "}
              <span className="text-muted font-normal">(optional)</span>
            </Label>
            <Input
              {...register("verificationMethod")}
              placeholder="e.g. CNIC verification and item description match"
              className={cn(FIELD, "mt-1 h-9")}
            />
          </div>

          {/* Resolution notes */}
          <div>
            <Label className="text-xs font-medium text-theme">
              Resolution Notes{" "}
              <span className="text-muted font-normal">(optional)</span>
            </Label>
            <Textarea
              {...register("resolutionNotes")}
              placeholder="Add any notes about how the case was resolved…"
              className={cn(FIELD, "mt-1 resize-none min-h-[80px] text-xs")}
            />
          </div>

          {/* Warning */}
          <div className="p-3 rounded-xl bg-amber-50 border border-amber-200">
            <p className="text-[11px] text-amber-700">
              ⚠️ This action is permanent. Both linked reports will be marked as
              resolved and removed from active listings.
            </p>
          </div>

          <div className="flex gap-2 pt-2">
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
              className="flex-1 h-9 bg-emerald-600 hover:bg-emerald-700 text-white"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  Resolving…
                </>
              ) : (
                "Mark as Resolved"
              )}
            </Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
}
