// src/features/lostFound/components/ClaimSheet.jsx
// Generic claim sheet.
// type="lost"  → "I found this item" (non-owner claims a lost report)
// type="found" → "This item is mine" (non-owner claims a found report)
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Loader2, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { claimSchema } from "../validations/lostFound.validation";

const FIELD =
  "bg-card border-[var(--border)] text-theme placeholder:text-muted focus:border-[var(--primary)]";

export default function ClaimSheet({
  open,
  onOpenChange,
  type = "lost", // "lost" | "found"
  itemName = "",
  onSubmit, // async (notes) => void
  isLoading = false,
}) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(claimSchema),
    defaultValues: { notes: "" },
  });

  const handleClose = () => {
    onOpenChange(false);
    reset();
  };

  const handleFormSubmit = async (data) => {
    await onSubmit(data.notes);
    handleClose();
  };

  const isLost = type === "lost";

  return (
    <Sheet open={open} onOpenChange={handleClose}>
      <SheetContent
        side="bottom"
        className="bg-[var(--bg)] border-[var(--border)] rounded-t-2xl"
      >
        <SheetHeader className="mb-4">
          <SheetTitle className="text-theme font-heading">
            {isLost ? "I Found This Item" : "This Item Is Mine"}
          </SheetTitle>
          <SheetDescription className="text-muted text-xs">
            {itemName && (
              <span className="font-medium text-theme">"{itemName}" — </span>
            )}
            {isLost
              ? "Tell the owner what you found and how to verify. Your contact info will be shared with the owner."
              : "Explain why this item belongs to you. Describe contents, proof of ownership."}
          </SheetDescription>
        </SheetHeader>

        {/* Info banner */}
        <div className="flex items-start gap-2 p-3 rounded-xl bg-blue-50 border border-blue-200 mb-4">
          <AlertCircle className="w-3.5 h-3.5 text-blue-600 shrink-0 mt-0.5" />
          <p className="text-[11px] text-blue-700 leading-relaxed">
            {isLost
              ? "Your name and phone number will be shared with the report owner so they can contact you. Please coordinate through police for safe handover."
              : "Your claim will be visible to the person who found the item. Contact police to arrange safe handover and verification."}
          </p>
        </div>

        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-3">
          <div>
            <Label className="text-xs font-medium text-theme">
              {isLost
                ? "Describe what you found and where *"
                : "Describe proof of ownership *"}
            </Label>
            <Textarea
              {...register("notes")}
              placeholder={
                isLost
                  ? "e.g. I found a black leather wallet near the lake yesterday. It contains ID cards and a SIM card. I can describe the contents in detail."
                  : "e.g. This is my wallet. It contains my CNIC (35201-XXXXXXX-1), a blue Meezan bank card, and a photo of my family. I lost it near Naran Lake on Feb 10."
              }
              className={cn(FIELD, "resize-none min-h-[120px] text-sm mt-1")}
            />
            {errors.notes?.message && (
              <p className="text-red-500 text-xs mt-0.5">
                {errors.notes.message}
              </p>
            )}
            <p className="text-[11px] text-muted mt-1">
              Min 10 characters, max 1000
            </p>
          </div>

          <div className="flex gap-2">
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
              ) : (
                "Submit Claim"
              )}
            </Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
}
