// src/features/hotels/components/admin/DeleteConfirmDialog.jsx
import { Loader2, Trash2 } from "lucide-react";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from "@/components/ui/alert-dialog";

export default function DeleteConfirmDialog({
  open,
  onOpenChange,
  onConfirm,
  isLoading,
  itemName,
}) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="bg-[var(--bg)] border-[var(--border)] max-w-sm">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-theme flex items-center gap-2">
            <Trash2 className="w-4 h-4 text-red-500" />
            Delete Hotel
          </AlertDialogTitle>
          <AlertDialogDescription className="text-muted text-sm">
            Are you sure you want to delete{" "}
            <span className="font-semibold text-theme">{itemName}</span>? This
            action cannot be undone. All images and data will be permanently
            removed.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel
            className="border-[var(--border)] text-theme"
            disabled={isLoading}
          >
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={onConfirm}
            disabled={isLoading}
            className="bg-red-500 hover:bg-red-600 text-white"
          >
            {isLoading ? (
              <span className="flex items-center gap-2">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                Deleting…
              </span>
            ) : (
              "Delete"
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
