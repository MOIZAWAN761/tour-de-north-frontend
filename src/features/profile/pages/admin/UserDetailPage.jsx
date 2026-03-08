import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  ArrowLeft,
  Edit,
  History,
  Mail,
  Phone,
  CreditCard,
  Calendar,
  MapPin,
  User,
  Shield,
  Loader2,
  Save,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { usePermissions } from "@/hooks/usePermissions";
import {
  useGetUserByIdQuery,
  useUpdateUserByAdminMutation,
} from "../../../../store/api/profileApi";
import { FadeIn } from "@/styles/animations/PageTransition";
import { toast } from "sonner";

/* ============================================
   UserDetailPage
   - For superadmin/admin viewing specific user
   - Shows all user + profile data
   - Edit mode for updating (role only for superadmin)
   - View audit history button
============================================ */

const ROLE_OPTIONS = [
  { value: "user", label: "User", color: "bg-gray-100 text-gray-700" },
  { value: "police", label: "Police", color: "bg-teal-100 text-teal-700" },
  { value: "admin", label: "Admin", color: "bg-blue-100 text-blue-700" },
  {
    value: "superadmin",
    label: "Superadmin",
    color: "bg-purple-100 text-purple-700",
  },
];

function InfoRow({ icon: Icon, label, value, className }) {
  return (
    <div
      className={cn(
        "flex items-start gap-3 py-2 border-b border-[var(--border)] last:border-0",
        className,
      )}
    >
      <Icon className="w-4 h-4 text-muted shrink-0 mt-0.5" />
      <div className="flex-1 min-w-0">
        <p className="text-xs text-muted">{label}</p>
        <p className="text-sm font-medium text-theme break-words">
          {value || "—"}
        </p>
      </div>
    </div>
  );
}

function SectionHeader({ children }) {
  return (
    <h3 className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted mb-2">
      {children}
    </h3>
  );
}

function EditRoleSection({ user, onRoleChange, isSaving }) {
  const { user: currentUser } = useSelector((state) => state.auth);
  const { isSuperadmin } = usePermissions();

  // Superadmin cannot edit their own role
  const canEditRole = isSuperadmin && user.id !== currentUser?.id;

  if (!canEditRole) {
    return (
      <div className="flex items-center gap-2">
        <Badge
          className={cn(
            "capitalize",
            user.role === "superadmin" && "bg-purple-500",
            user.role === "admin" && "bg-blue-500",
            user.role === "police" && "bg-teal-500",
            user.role === "user" && "bg-gray-500",
          )}
        >
          {user.role}
        </Badge>
        {user.id === currentUser?.id && (
          <span className="text-xs text-muted">(your account)</span>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <Label className="text-xs font-medium text-theme">Change Role</Label>
      <Select
        value={user.role}
        onValueChange={onRoleChange}
        disabled={isSaving}
      >
        <SelectTrigger className="w-full sm:w-48 h-9 border-[var(--border)] bg-card">
          <SelectValue />
        </SelectTrigger>
        <SelectContent className="bg-[var(--bg)] border-[var(--border)]">
          {ROLE_OPTIONS.map((role) => (
            <SelectItem
              key={role.value}
              value={role.value}
              className="text-theme cursor-pointer focus:bg-[var(--primary)] focus:text-white"
            >
              <span className="flex items-center gap-2">
                <Shield className="w-3.5 h-3.5" />
                {role.label}
              </span>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

export default function UserDetailPage() {
  const { userId } = useParams();
  const navigate = useNavigate();
  const { user: currentUser } = useSelector((state) => state.auth);
  const { isSuperadmin } = usePermissions();

  const [isEditing, setIsEditing] = useState(false);
  const [editedRole, setEditedRole] = useState(null);

  const { data, isLoading, isError } = useGetUserByIdQuery(userId);
  const [updateUser, { isLoading: isUpdating }] =
    useUpdateUserByAdminMutation();

  const user = data?.data;

  // Handle role change
  const handleRoleChange = async (newRole) => {
    if (!isSuperadmin) {
      toast.error("Only superadmins can change roles");
      return;
    }

    if (user.id === currentUser?.id) {
      toast.error("You cannot change your own role");
      return;
    }

    try {
      await updateUser({
        userId,
        body: { role: newRole },
      }).unwrap();
      toast.success("Role updated successfully");
      setEditedRole(null);
      setIsEditing(false);
    } catch (error) {
      toast.error(error?.data?.message || "Failed to update role");
    }
  };

  // Handle edit cancel
  const handleCancel = () => {
    setEditedRole(null);
    setIsEditing(false);
  };

  if (isLoading) {
    return (
      <div className="p-6 max-w-xl mx-auto space-y-4">
        <Skeleton className="h-8 w-32" />
        <Skeleton className="h-32 w-full rounded-xl" />
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-16 w-full rounded-xl" />
        ))}
      </div>
    );
  }

  if (isError || !user) {
    return (
      <div className="p-6 max-w-xl mx-auto text-center py-16">
        <p className="text-sm text-muted">User not found.</p>
        <button
          onClick={() => navigate(-1)}
          className="mt-2 text-xs text-[var(--primary)] hover:underline"
        >
          Go back
        </button>
      </div>
    );
  }

  const isOwnProfile = user.id === currentUser?.id;

  return (
    <FadeIn>
      <div className="p-6 max-w-xl mx-auto pb-12">
        {/* Header */}
        <div className="flex items-center gap-2 mb-5 flex-wrap">
          <button
            onClick={() => navigate(-1)}
            className="group flex items-center gap-1.5 text-xs text-muted hover:text-theme transition-colors mr-auto"
          >
            <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
            Back
          </button>

          {/* Audit button */}
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate(`/superadmin/users/${userId}/audit`)}
            className="h-8 gap-1.5 border-[var(--border)] text-muted hover:text-theme text-xs"
          >
            <History className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Audit Logs</span>
          </Button>

          {/* Edit button - only for superadmin and not own profile */}
          {isSuperadmin && !isOwnProfile && !isEditing && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsEditing(true)}
              className="h-8 gap-1.5 border-[var(--border)] text-theme text-xs"
            >
              <Edit className="w-3.5 h-3.5" />
              Edit
            </Button>
          )}
        </div>

        {/* User header */}
        <div className="flex items-center gap-4 p-4 rounded-xl border border-[var(--border)] bg-card mb-5">
          <div className="w-14 h-14 rounded-full bg-[var(--primary)]/10 flex items-center justify-center shrink-0">
            <User className="w-7 h-7 text-[var(--primary)]" />
          </div>
          <div className="flex-1 min-w-0">
            <h1 className="text-lg font-heading font-bold text-theme truncate">
              {user.name}
            </h1>
            <div className="flex items-center gap-2 mt-1">
              <Badge
                className={cn(
                  "capitalize",
                  user.role === "superadmin" && "bg-purple-500",
                  user.role === "admin" && "bg-blue-500",
                  user.role === "police" && "bg-teal-500",
                  user.role === "user" && "bg-gray-500",
                )}
              >
                {user.role}
              </Badge>
              {user.phoneVerified && (
                <Badge
                  variant="outline"
                  className="text-[9px] border-green-500 text-green-600"
                >
                  Phone Verified
                </Badge>
              )}
            </div>
          </div>
        </div>

        {/* Edit mode banner */}
        {isEditing && (
          <div className="mb-4 p-3 rounded-lg bg-amber-50 border border-amber-200">
            <p className="text-xs text-amber-700">
              You are editing {user.name}'s profile. Only role can be changed.
            </p>
          </div>
        )}

        {/* Main content */}
        <div className="space-y-6">
          {/* Account Information */}
          <div>
            <SectionHeader>Account Information</SectionHeader>
            <div className="p-3 rounded-xl border border-[var(--border)] bg-card">
              <InfoRow icon={Mail} label="Email" value={user.email} />
              <InfoRow icon={Phone} label="Phone" value={user.phone} />
              <InfoRow icon={CreditCard} label="CNIC" value={user.cnic} />
              <InfoRow
                icon={Calendar}
                label="Member Since"
                value={
                  user.userCreatedAt
                    ? new Date(user.userCreatedAt).toLocaleDateString()
                    : null
                }
              />
            </div>
          </div>

          {/* Role Section - Editable only for superadmin */}
          <div>
            <SectionHeader>Role & Permissions</SectionHeader>
            <div className="p-3 rounded-xl border border-[var(--border)] bg-card">
              {isEditing ? (
                <div className="space-y-3">
                  <EditRoleSection
                    user={user}
                    onRoleChange={handleRoleChange}
                    isSaving={isUpdating}
                  />
                  <div className="flex gap-2 pt-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={handleCancel}
                      disabled={isUpdating}
                      className="flex-1 h-8 border-[var(--border)] text-theme text-xs"
                    >
                      <X className="w-3.5 h-3.5 mr-1" />
                      Cancel
                    </Button>
                    {/* Save is handled by onRoleChange directly */}
                  </div>
                </div>
              ) : (
                <InfoRow
                  icon={Shield}
                  label="Role"
                  value={user.role}
                  className="border-0"
                />
              )}
            </div>
          </div>

          {/* Personal Details */}
          {(user.dob || user.gender || user.nationality) && (
            <div>
              <SectionHeader>Personal Details</SectionHeader>
              <div className="p-3 rounded-xl border border-[var(--border)] bg-card">
                {user.dob && (
                  <InfoRow
                    icon={Calendar}
                    label="Date of Birth"
                    value={new Date(user.dob).toLocaleDateString()}
                  />
                )}
                {user.gender && (
                  <InfoRow icon={User} label="Gender" value={user.gender} />
                )}
                {user.nationality && (
                  <InfoRow
                    icon={User}
                    label="Nationality"
                    value={user.nationality}
                  />
                )}
              </div>
            </div>
          )}

          {/* Address */}
          {user.address && (
            <div>
              <SectionHeader>Address</SectionHeader>
              <div className="p-3 rounded-xl border border-[var(--border)] bg-card">
                <InfoRow
                  icon={MapPin}
                  label="Address"
                  value={[
                    user.address.line,
                    user.address.city,
                    user.address.province,
                    user.address.country,
                  ]
                    .filter(Boolean)
                    .join(", ")}
                />
                {user.address.postalCode && (
                  <InfoRow
                    icon={MapPin}
                    label="Postal Code"
                    value={user.address.postalCode}
                    className="border-0 pl-7"
                  />
                )}
              </div>
            </div>
          )}

          {/* Emergency Contact */}
          {user.emergencyContact && (
            <div>
              <SectionHeader>Emergency Contact</SectionHeader>
              <div className="p-3 rounded-xl border border-[var(--border)] bg-card">
                {user.emergencyContact.name && (
                  <InfoRow
                    icon={User}
                    label="Name"
                    value={`${user.emergencyContact.name} ${
                      user.emergencyContact.relationship
                        ? `(${user.emergencyContact.relationship})`
                        : ""
                    }`}
                  />
                )}
                {user.emergencyContact.phone && (
                  <InfoRow
                    icon={Phone}
                    label="Phone"
                    value={user.emergencyContact.phone}
                  />
                )}
                {user.emergencyContact.email && (
                  <InfoRow
                    icon={Mail}
                    label="Email"
                    value={user.emergencyContact.email}
                  />
                )}
                {user.emergencyContact.address && (
                  <InfoRow
                    icon={MapPin}
                    label="Address"
                    value={user.emergencyContact.address}
                    className="border-0"
                  />
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </FadeIn>
  );
}
