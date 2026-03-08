// src/features/places/components/admin/PlaceImagesPanel.jsx
import { useRef } from "react";
import { Plus, Trash2, Loader2, ImageIcon, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export default function PlaceImagesPanel({
  images = [],
  onAddImage,
  onDeleteImage,
  isAddingImage,
  isDeletingImage,
  deletingImageId,
}) {
  const fileInputRef = useRef(null);

  const handleFileSelect = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const validTypes = ["image/jpeg", "image/png", "image/gif", "image/webp"];
    if (!validTypes.includes(file.type)) {
      toast.error("Only JPG, PNG, GIF, WEBP allowed");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      toast.error("Image must be less than 10MB");
      return;
    }

    const formData = new FormData();
    formData.append("image", file);
    onAddImage(formData);
    e.target.value = "";
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-theme">
          Additional Images ({images.length})
        </span>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="gap-1.5 text-xs border-[var(--border)] text-theme"
          onClick={() => fileInputRef.current?.click()}
          disabled={isAddingImage}
        >
          {isAddingImage ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Plus className="w-3.5 h-3.5" />
          )}
          Add Image
        </Button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/gif,image/webp"
          onChange={handleFileSelect}
          className="hidden"
        />
      </div>

      {images.length === 0 ? (
        <div
          onClick={() => fileInputRef.current?.click()}
          className={cn(
            "border-2 border-dashed border-[var(--border)] rounded-xl p-6",
            "flex flex-col items-center justify-center text-center cursor-pointer",
            "hover:border-[var(--primary)] transition-colors",
          )}
        >
          <Upload className="w-8 h-8 text-muted mb-2" />
          <p className="text-sm text-muted">Click to add gallery images</p>
          <p className="text-xs text-muted mt-0.5">
            JPG, PNG, WEBP · max 10MB each
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
          {images.map((img) => (
            <div
              key={img.id}
              className="relative group aspect-square rounded-lg overflow-hidden bg-[var(--border)]"
            >
              <img
                src={img.url}
                alt={img.caption || "Place image"}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <button
                  type="button"
                  onClick={() => onDeleteImage(img.id)}
                  disabled={isDeletingImage && deletingImageId === img.id}
                  className="p-1.5 rounded-full bg-red-500 text-white hover:bg-red-600 transition-colors"
                >
                  {isDeletingImage && deletingImageId === img.id ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Trash2 className="w-4 h-4" />
                  )}
                </button>
              </div>
              {img.caption && (
                <div className="absolute bottom-0 inset-x-0 bg-black/60 px-1.5 py-0.5">
                  <p className="text-white text-xs truncate">{img.caption}</p>
                </div>
              )}
            </div>
          ))}

          {/* Add more button in grid */}
          <div
            onClick={() => fileInputRef.current?.click()}
            className={cn(
              "aspect-square rounded-lg border-2 border-dashed border-[var(--border)]",
              "flex items-center justify-center cursor-pointer",
              "hover:border-[var(--primary)] transition-colors",
            )}
          >
            {isAddingImage ? (
              <Loader2 className="w-5 h-5 text-muted animate-spin" />
            ) : (
              <Plus className="w-5 h-5 text-muted" />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
