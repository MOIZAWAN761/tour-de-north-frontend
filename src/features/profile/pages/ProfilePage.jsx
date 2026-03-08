import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { usePermissions } from "@/hooks/usePermissions";
import { FadeIn } from "@/styles/animations/PageTransition";
import { useProfile } from "../hooks/useProfile";
import { useProfileImage } from "../hooks/useProfileImage";
import ProfileImageUpload from "../components/ProfileImageUpload";
import ProfileInfoDisplay from "../components/ProfileInfoDisplay";
import ProfileEditForm from "../components/ProfileEditForm";

/* ============================================
   ProfilePage
   - Main user profile page (/profile)
   - Shows profile data + image
   - Edit mode toggle
   - Image upload/delete
============================================ */

function LoadingSkeleton() {
  return (
    <div className="max-w-xl mx-auto space-y-6 pb-10">
      {/* Back button skeleton */}
      <Skeleton className="h-6 w-20" />

      {/* Avatar skeleton */}
      <div className="flex justify-center">
        <Skeleton className="h-24 w-24 rounded-full" />
      </div>

      {/* Tabs skeleton */}
      <Skeleton className="h-10 w-full rounded-lg" />

      {/* Content skeleton */}
      <div className="space-y-4">
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="h-4 w-2/3" />
      </div>
    </div>
  );
}

export default function ProfilePage() {
  const navigate = useNavigate();
  const { isSuperadmin, isAdmin } = usePermissions();
  const [activeTab, setActiveTab] = useState("view");
  const [isEditMode, setIsEditMode] = useState(false);

  const { profile, initials, isLoading, isError, isUpdating, updateProfile } =
    useProfile();

  const { uploadImage, deleteImage, isUploading, isDeleting } =
    useProfileImage();

  // Handle image upload
  const handleImageUpload = async (file) => {
    const result = await uploadImage(file);
    return result;
  };

  // Handle image delete
  const handleImageDelete = async () => {
    await deleteImage();
  };

  // Handle profile update
  const handleProfileUpdate = async (values) => {
    await updateProfile(values);
    setIsEditMode(false);
  };

  // Handle edit cancel
  const handleEditCancel = () => {
    setIsEditMode(false);
  };

  // Determine if user can access admin section
  const canViewAdmin = isSuperadmin || isAdmin;

  if (isLoading) {
    return (
      <div className="p-6 max-w-xl mx-auto">
        <LoadingSkeleton />
      </div>
    );
  }

  if (isError || !profile) {
    return (
      <div className="p-6 max-w-xl mx-auto text-center py-16">
        <p className="text-muted text-sm">Failed to load profile.</p>
        <button
          onClick={() => navigate(-1)}
          className="mt-2 text-xs text-[var(--primary)] hover:underline"
        >
          Go back
        </button>
      </div>
    );
  }

  return (
    <FadeIn>
      <div className="p-6 max-w-xl mx-auto pb-16">
        {/* Back button */}
        <button
          onClick={() => navigate(-1)}
          className="group flex items-center gap-1.5 text-xs text-muted hover:text-theme transition-colors mb-4"
        >
          <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
          Back
        </button>

        {/* Profile Image Upload */}
        <div className="mb-6">
          <ProfileImageUpload
            imageUrl={profile.profileImage}
            initials={initials}
            onUpload={handleImageUpload}
            onDelete={handleImageDelete}
            isUploading={isUploading}
            isDeleting={isDeleting}
          />
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2 bg-[var(--border)]/40">
            <TabsTrigger value="view">View Profile</TabsTrigger>
            {canViewAdmin && (
              <TabsTrigger value="admin">Admin Actions</TabsTrigger>
            )}
          </TabsList>

          <TabsContent value="view" className="mt-6">
            {isEditMode ? (
              <ProfileEditForm
                profile={profile}
                onSubmit={handleProfileUpdate}
                onCancel={handleEditCancel}
                isSubmitting={isUpdating}
              />
            ) : (
              <ProfileInfoDisplay
                profile={profile}
                onEditClick={() => setIsEditMode(true)}
                isOwnProfile={true}
              />
            )}
          </TabsContent>

          {canViewAdmin && (
            <TabsContent value="admin" className="mt-6">
              <div className="space-y-4">
                <div className="p-4 rounded-xl border border-[var(--border)] bg-card">
                  <h3 className="text-sm font-semibold text-theme mb-2">
                    Admin Access
                  </h3>
                  <p className="text-xs text-muted mb-3">
                    You have administrative privileges.
                  </p>
                  <div className="flex flex-col gap-2">
                    {isSuperadmin && (
                      <button
                        onClick={() => navigate("/superadmin/users")}
                        className="text-left px-3 py-2 rounded-lg bg-[var(--primary)]/10 text-[var(--primary)] text-sm hover:bg-[var(--primary)]/20 transition-colors"
                      >
                        Manage All Users
                      </button>
                    )}
                    {(isAdmin || isSuperadmin) && (
                      <button
                        onClick={() => navigate("/admin/users")}
                        className="text-left px-3 py-2 rounded-lg bg-[var(--primary)]/10 text-[var(--primary)] text-sm hover:bg-[var(--primary)]/20 transition-colors"
                      >
                        User Management
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </TabsContent>
          )}
        </Tabs>
      </div>
    </FadeIn>
  );
}
