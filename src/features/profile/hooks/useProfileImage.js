//

// src/features/profile/hooks/useProfileImage.js
//
// Manages profile image upload and delete.
// Validates file client-side before sending to backend.
//
// Upload shape: FormData with field name "image"
// (matches multer config: upload.single("image"))

import { useCallback } from "react";
import {
  useUploadProfileImageMutation,
  useDeleteProfileImageMutation,
} from "@/store/api/profileApi";
import { profileImageSchema } from "../validations/profile.validation";
import { toast } from "sonner";

export function useProfileImage() {
  const [uploadImage, { isLoading: isUploading }] =
    useUploadProfileImageMutation();
  const [deleteImage, { isLoading: isDeleting }] =
    useDeleteProfileImageMutation();

  // ── Client-side file validation ──────────────────────────────────────────
  const validateFile = useCallback((file) => {
    try {
      profileImageSchema.parse({ file });
      return { valid: true, error: null };
    } catch (err) {
      const error = err.errors?.[0]?.message || "Invalid file";
      return { valid: false, error };
    }
  }, []);

  // ── Upload handler ───────────────────────────────────────────────────────
  //
  // Backend expects: POST /api/profile/me/image
  // Content-Type:    multipart/form-data  (set automatically by browser)
  // Field name:      "image"  (matches upload.single("image") in routes)
  //
  const handleUpload = useCallback(
    async (file) => {
      const validation = validateFile(file);
      if (!validation.valid) {
        toast.error(validation.error);
        return { success: false, error: validation.error };
      }

      const formData = new FormData();
      formData.append("image", file); // ← must match multer field name

      try {
        const result = await uploadImage(formData).unwrap();
        toast.success("Profile image uploaded successfully");
        // Backend returns: { success, message, data: { profileImageUrl } }
        return { success: true, data: result.data };
      } catch (error) {
        const message = error?.data?.message || "Failed to upload image";
        toast.error(message);
        return { success: false, error: message };
      }
    },
    [uploadImage, validateFile],
  );

  // ── Delete handler ───────────────────────────────────────────────────────
  const handleDelete = useCallback(async () => {
    try {
      await deleteImage().unwrap();
      toast.success("Profile image removed");
      return { success: true };
    } catch (error) {
      const message = error?.data?.message || "Failed to delete image";
      toast.error(message);
      return { success: false, error: message };
    }
  }, [deleteImage]);

  return {
    uploadImage:  handleUpload,
    deleteImage:  handleDelete,
    isUploading,
    isDeleting,
    validateFile,
  };
}