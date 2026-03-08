import { format } from "date-fns";
import {
  Mail,
  Phone,
  CreditCard,
  Calendar,
  User,
  Globe,
  MapPin,
  MapPinned,
  Hash,
  Heart,
  PhoneCall,
  Edit,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

/* ============================================
   ProfileInfoDisplay Component
   Shows user data in view mode
   - User table fields (read-only)
   - Profile table fields (if exists)
   - Emergency contact card
============================================ */

// ── Info Row Component ──────────────────────────────────────────────────────
function InfoRow({ icon: Icon, label, value, className }) {
  if (!value) return null;

  return (
    <div className={cn("flex items-start gap-3 py-2", className)}>
      <Icon className="w-4 h-4 text-muted shrink-0 mt-0.5" />
      <div className="flex-1 min-w-0">
        <p className="text-xs text-muted">{label}</p>
        <p className="text-sm font-medium text-theme break-words">{value}</p>
      </div>
    </div>
  );
}

// ── Section Header ──────────────────────────────────────────────────────────
function SectionHeader({ children, className }) {
  return (
    <h3
      className={cn(
        "text-[10px] font-bold uppercase tracking-[0.12em] text-muted mb-2",
        className,
      )}
    >
      {children}
    </h3>
  );
}

// ── Emergency Contact Card ──────────────────────────────────────────────────
function EmergencyContactCard({ contact }) {
  if (!contact || Object.keys(contact).length === 0) {
    return (
      <div className="text-center py-6 border border-dashed border-[var(--border)] rounded-xl">
        <Heart className="w-8 h-8 text-muted/30 mx-auto mb-2" />
        <p className="text-xs text-muted">No emergency contact added yet</p>
      </div>
    );
  }

  return (
    <div className="border border-[var(--border)] rounded-xl p-3 space-y-2">
      {contact.name && (
        <div className="flex items-center gap-2">
          <User className="w-3.5 h-3.5 text-muted" />
          <span className="text-sm font-medium text-theme">{contact.name}</span>
          {contact.relationship && (
            <Badge variant="outline" className="text-[10px] px-1.5 py-0">
              {contact.relationship}
            </Badge>
          )}
        </div>
      )}

      {contact.phone && (
        <div className="flex items-center gap-2 text-xs">
          <PhoneCall className="w-3.5 h-3.5 text-muted" />
          <a
            href={`tel:${contact.phone}`}
            className="text-[var(--primary)] hover:underline"
          >
            {contact.phone}
          </a>
        </div>
      )}

      {contact.email && (
        <div className="flex items-center gap-2 text-xs">
          <Mail className="w-3.5 h-3.5 text-muted" />
          <a
            href={`mailto:${contact.email}`}
            className="text-[var(--primary)] hover:underline"
          >
            {contact.email}
          </a>
        </div>
      )}

      {contact.address && (
        <div className="flex items-start gap-2 text-xs">
          <MapPin className="w-3.5 h-3.5 text-muted shrink-0 mt-0.5" />
          <span className="text-muted">{contact.address}</span>
        </div>
      )}
    </div>
  );
}

// ── Main Component ──────────────────────────────────────────────────────────
export default function ProfileInfoDisplay({
  profile,
  onEditClick,
  isOwnProfile = true,
}) {
  if (!profile) return null;

  const {
    name,
    email,
    phone,
    cnic,
    role,
    phoneVerified,
    emailVerified,
    dob,
    gender,
    nationality,
    address,
    emergencyContact,
  } = profile;

  // Format address for display
  const fullAddress = address
    ? [address.line, address.city, address.province, address.country]
        .filter(Boolean)
        .join(", ")
    : null;

  return (
    <div className="space-y-6">
      {/* Header with role badge */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-heading font-bold text-theme">{name}</h2>
          <div className="flex items-center gap-2 mt-1">
            <Badge
              className={cn(
                "capitalize",
                role === "superadmin" && "bg-purple-500",
                role === "admin" && "bg-blue-500",
                role === "police" && "bg-teal-500",
                role === "user" && "bg-gray-500",
              )}
            >
              {role}
            </Badge>
            {phoneVerified && (
              <Badge
                variant="outline"
                className="text-[10px] border-green-500 text-green-600"
              >
                Phone Verified
              </Badge>
            )}
            {emailVerified && (
              <Badge
                variant="outline"
                className="text-[10px] border-blue-500 text-blue-600"
              >
                Email Verified
              </Badge>
            )}
          </div>
        </div>

        {isOwnProfile && (
          <Button
            onClick={onEditClick}
            size="sm"
            className="gap-1.5 bg-[var(--primary)] text-white"
          >
            <Edit className="w-3.5 h-3.5" />
            Edit Profile
          </Button>
        )}
      </div>

      <Separator />

      {/* User Table Data (read-only) */}
      <div>
        <SectionHeader>Account Information</SectionHeader>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          <InfoRow icon={Mail} label="Email" value={email} />
          <InfoRow icon={Phone} label="Phone" value={phone} />
          <InfoRow icon={CreditCard} label="CNIC" value={cnic} />
          <InfoRow
            icon={Calendar}
            label="Member Since"
            value={
              profile.userCreatedAt
                ? format(new Date(profile.userCreatedAt), "MMMM yyyy")
                : null
            }
          />
        </div>
      </div>

      {/* Profile Table Data (if exists) */}
      {(dob || gender || nationality) && (
        <div>
          <SectionHeader>Personal Details</SectionHeader>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {dob && (
              <InfoRow
                icon={Calendar}
                label="Date of Birth"
                value={format(new Date(dob), "PPP")}
              />
            )}
            {gender && <InfoRow icon={User} label="Gender" value={gender} />}
            {nationality && (
              <InfoRow icon={Globe} label="Nationality" value={nationality} />
            )}
          </div>
        </div>
      )}

      {/* Address */}
      {fullAddress && (
        <div>
          <SectionHeader>Address</SectionHeader>
          <InfoRow icon={MapPinned} label="Location" value={fullAddress} />
          {address?.postalCode && (
            <InfoRow
              icon={Hash}
              label="Postal Code"
              value={address.postalCode}
              className="pl-7"
            />
          )}
        </div>
      )}

      {/* Emergency Contact */}
      <div>
        <SectionHeader>Emergency Contact</SectionHeader>
        <EmergencyContactCard contact={emergencyContact} />
      </div>
    </div>
  );
}
