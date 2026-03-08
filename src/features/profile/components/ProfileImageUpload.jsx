import { useRef, useState } from "react";
import { Camera, Loader2, X } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

/* ============================================
   ProfileImageUpload Component
   - Shows current profile image or initials
   - Pencil icon overlay (like WhatsApp)
   - Click to upload new image
   - Preview before upload
   - Option to delete existing image
============================================ */
export default function ProfileImageUpload({
  imageUrl,
  initials,
  onUpload,
  onDelete,
  isUploading = false,
  isDeleting = false,
  className,
}) {
  const fileInputRef = useRef(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);

  // Handle file selection
  const handleFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Create preview
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    setSelectedFile(file);
  };

  // Handle upload confirmation
  const handleUploadConfirm = async () => {
    if (!selectedFile) return;

    const result = await onUpload(selectedFile);

    // Clean up
    URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    setSelectedFile(null);

    if (result?.success) {
      // Success - image updated
    }
  };

  // Handle upload cancel
  const handleUploadCancel = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setPreviewUrl(null);
    setSelectedFile(null);
  };

  // Handle delete confirmation
  const handleDeleteConfirm = async () => {
    setShowDeleteDialog(false);
    await onDelete();
  };

  // Get display image
  const displayImage = previewUrl || imageUrl;

  return (
    <>
      <div className={cn("relative group w-fit mx-auto", className)}>
        {/* Avatar */}
        <Avatar className="h-24 w-24 border-4 border-[var(--border)] shadow-md">
          <AvatarImage src={displayImage} alt="Profile" />
          <AvatarFallback className="bg-[var(--primary)]/10 text-[var(--primary)] text-2xl font-bold">
            {initials}
          </AvatarFallback>
        </Avatar>

        {/* Loading overlay */}
        {(isUploading || isDeleting) && (
          <div className="absolute inset-0 rounded-full bg-black/50 flex items-center justify-center">
            <Loader2 className="w-6 h-6 text-white animate-spin" />
          </div>
        )}

        {/* Pencil icon - always visible on hover */}
        <label
          htmlFor="profile-image-upload"
          className={cn(
            "absolute -bottom-1 -right-1",
            "w-8 h-8 rounded-full bg-[var(--primary)]",
            "flex items-center justify-center",
            "cursor-pointer shadow-md",
            "transition-all duration-200",
            "hover:bg-[var(--primary)]/90 hover:scale-105",
            (isUploading || isDeleting) && "opacity-50 pointer-events-none",
          )}
        >
          <Camera className="w-4 h-4 text-white" />
          <input
            ref={fileInputRef}
            id="profile-image-upload"
            type="file"
            accept="image/jpeg,image/png,image/gif,image/webp"
            onChange={handleFileSelect}
            className="hidden"
            disabled={isUploading || isDeleting}
          />
        </label>

        {/* Delete button - only if image exists */}
        {imageUrl && !previewUrl && (
          <button
            onClick={() => setShowDeleteDialog(true)}
            disabled={isUploading || isDeleting}
            className={cn(
              "absolute -bottom-1 -left-1",
              "w-8 h-8 rounded-full bg-red-500",
              "flex items-center justify-center",
              "cursor-pointer shadow-md",
              "transition-all duration-200",
              "hover:bg-red-600 hover:scale-105",
              (isUploading || isDeleting) && "opacity-50 pointer-events-none",
            )}
          >
            <X className="w-4 h-4 text-white" />
          </button>
        )}
      </div>

      {/* Preview Dialog */}
      <Dialog open={!!previewUrl} onOpenChange={() => handleUploadCancel()}>
        <DialogContent className="bg-[var(--bg)] border-[var(--border)] sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-theme">Preview Image</DialogTitle>
            <DialogDescription className="text-muted">
              Does this look good?
            </DialogDescription>
          </DialogHeader>

          <div className="flex justify-center py-4">
            <Avatar className="h-40 w-40 border-4 border-[var(--border)]">
              <AvatarImage src={previewUrl} alt="Preview" />
              <AvatarFallback>{initials}</AvatarFallback>
            </Avatar>
          </div>

          <DialogFooter className="flex gap-2 sm:justify-center">
            <Button
              variant="outline"
              onClick={handleUploadCancel}
              className="border-[var(--border)] text-theme"
            >
              Cancel
            </Button>
            <Button
              onClick={handleUploadConfirm}
              disabled={isUploading}
              className="bg-[var(--primary)] text-white"
            >
              {isUploading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  Uploading...
                </>
              ) : (
                "Upload"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent className="bg-[var(--bg)] border-[var(--border)] sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-theme">Remove Image?</DialogTitle>
            <DialogDescription className="text-muted">
              This will permanently delete your profile image.
            </DialogDescription>
          </DialogHeader>

          <DialogFooter className="flex gap-2 sm:justify-center">
            <Button
              variant="outline"
              onClick={() => setShowDeleteDialog(false)}
              className="border-[var(--border)] text-theme"
            >
              Cancel
            </Button>
            <Button
              onClick={handleDeleteConfirm}
              disabled={isDeleting}
              className="bg-red-500 text-white hover:bg-red-600"
            >
              {isDeleting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  Removing...
                </>
              ) : (
                "Remove"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
