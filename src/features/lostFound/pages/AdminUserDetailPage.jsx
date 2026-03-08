// src/features/lostFound/pages/AdminUserDetailPage.jsx
//
// Full user detail page — reached by clicking "View User Profile" on any
// lost/found report detail page.
//
// Route:  /admin/lost-found/users/:userId
//         (add this route in your router config)
//
// Uses:   useGetUserByIdQuery from profileApi — same query the profile
//         feature's admin UserDetailPage uses, so data is identical.
//
// Shows:
//   • Profile image + name + role + verification badges
//   • Contact info  (phone, email, CNIC)
//   • Address
//   • Emergency contact
//   • Account meta (joined, last updated)
//   • Audit history link

import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  User,
  Phone,
  Mail,
  CreditCard,
  MapPin,
  Calendar,
  Shield,
  CheckCircle2,
  AlertCircle,
  Clock,
  UserCog,
  History,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { useGetUserByIdQuery } from "@/store/api/profileApi";

/* ── helpers ─────────────────────────────────────────────────────────────── */
function formatDate(d) {
  if (!d) return "—";
  return new Date(d).toLocaleDateString("en-PK", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

/* ── Section label ────────────────────────────────────────────────────────── */
function SectionLabel({ children }) {
  return (
    <p className="text-[10px] font-bold uppercase tracking-wider text-muted mt-5 mb-2 px-1">
      {children}
    </p>
  );
}

/* ── Info row ─────────────────────────────────────────────────────────────── */
function InfoRow({
  icon: Icon,
  label,
  value,
  href,
  mono = false,
  missing = false,
}) {
  return (
    <div className="flex items-center gap-2.5 py-2.5 border-b border-[var(--border)] last:border-0">
      <Icon className="w-3.5 h-3.5 text-muted shrink-0" />
      <span className="text-xs text-muted w-28 shrink-0">{label}</span>
      {href ? (
        <a
          href={href}
          className="text-xs text-[var(--primary)] hover:underline truncate font-medium"
        >
          {value}
        </a>
      ) : (
        <span
          className={cn(
            "text-xs truncate font-medium",
            missing ? "text-muted/50 italic" : "text-theme",
            mono && "font-mono",
          )}
        >
          {value || "—"}
        </span>
      )}
    </div>
  );
}

/* ── Verification badge ───────────────────────────────────────────────────── */
function VerifiedBadge({ label, verified }) {
  return (
    <div
      className={cn(
        "flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-semibold",
        verified
          ? "bg-emerald-100 text-emerald-700"
          : "bg-gray-100 text-gray-500",
      )}
    >
      {verified ? (
        <CheckCircle2 className="w-3 h-3" />
      ) : (
        <AlertCircle className="w-3 h-3" />
      )}
      {label} {verified ? "Verified" : "Unverified"}
    </div>
  );
}

/* ── Role badge ───────────────────────────────────────────────────────────── */
function RoleBadge({ role }) {
  const colors = {
    admin: "bg-purple-100 text-purple-700",
    police: "bg-blue-100 text-blue-700",
    superadmin: "bg-red-100 text-red-700",
    user: "bg-gray-100 text-gray-600",
  };
  return (
    <span
      className={cn(
        "px-2.5 py-1 rounded-full text-[11px] font-semibold capitalize",
        colors[role] ?? colors.user,
      )}
    >
      {role}
    </span>
  );
}

/* ── Main export ─────────────────────────────────────────────────────────── */
export default function AdminUserDetailPage() {
  const { userId } = useParams();
  const navigate = useNavigate();

  const { data, isLoading, isError } = useGetUserByIdQuery(userId, {
    skip: !userId,
  });

  const user = data?.data;

  /* ── Loading ── */
  if (isLoading) {
    return (
      <div className="p-4 space-y-4 max-w-lg mx-auto">
        <Skeleton className="h-8 w-24" />
        <div className="flex items-center gap-4">
          <Skeleton className="h-20 w-20 rounded-full" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-5 w-40" />
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-4 w-32" />
          </div>
        </div>
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <Skeleton key={i} className="h-10 w-full rounded-xl" />
        ))}
      </div>
    );
  }

  /* ── Error / not found ── */
  if (isError || !user) {
    return (
      <div className="text-center py-20 px-4">
        <AlertCircle className="w-10 h-10 text-muted/30 mx-auto mb-3" />
        <p className="text-muted text-sm">User not found</p>
        <button
          onClick={() => navigate(-1)}
          className="mt-3 text-xs text-[var(--primary)] hover:underline"
        >
          ← Go back
        </button>
      </div>
    );
  }

  /* ── Initials fallback ── */
  const initials = user.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "U";

  /* ── Address string ── */
  const addressParts = [
    user.address?.line,
    user.address?.city,
    user.address?.province,
    user.address?.country,
  ].filter(Boolean);
  const addressStr = addressParts.length ? addressParts.join(", ") : null;

  return (
    <div className="p-4 pb-12 max-w-lg mx-auto">
      {/* ── Back ── */}
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-1.5 text-sm text-muted hover:text-theme mb-5 group"
      >
        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
        Back
      </button>

      {/* ── Profile hero ── */}
      <div className="flex items-center gap-4 mb-5">
        {/* Avatar */}
        <div className="h-20 w-20 rounded-full border-2 border-[var(--primary)]/20 overflow-hidden bg-[var(--primary)]/10 flex items-center justify-center shrink-0">
          {user.profileImage ? (
            <img
              src={user.profileImage}
              alt={user.name}
              className="w-full h-full object-cover"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
          ) : (
            <span className="text-2xl font-bold text-[var(--primary)] font-heading">
              {initials}
            </span>
          )}
        </div>

        {/* Name + role + badges */}
        <div className="flex-1 min-w-0">
          <h1 className="text-lg font-heading font-bold text-theme truncate">
            {user.name}
          </h1>
          <div className="flex items-center gap-2 mt-1 flex-wrap">
            <RoleBadge role={user.role} />
            <span className="text-[10px] text-muted">
              ID #{user.id ?? user.userId}
            </span>
          </div>
          <div className="flex items-center gap-1.5 mt-2 flex-wrap">
            <VerifiedBadge label="Phone" verified={user.phoneVerified} />
            <VerifiedBadge label="Email" verified={user.emailVerified} />
          </div>
        </div>
      </div>

      {/* ── Quick actions ── */}
      <div className="flex gap-2 mb-2">
        {user.phone && (
          <a
            href={`tel:${user.phone}`}
            className="flex-1 flex items-center justify-center gap-1.5 h-9 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 transition-colors"
          >
            <Phone className="w-3.5 h-3.5" />
            Call
          </a>
        )}
        {user.email && (
          <a
            href={`mailto:${user.email}`}
            className="flex-1 flex items-center justify-center gap-1.5 h-9 rounded-xl bg-[var(--primary)] text-white text-xs font-semibold hover:opacity-90 transition-opacity"
          >
            <Mail className="w-3.5 h-3.5" />
            Email
          </a>
        )}
        <button
          onClick={() => navigate(`/admin/profiles/${userId}/audit`)}
          className="flex items-center justify-center gap-1.5 px-3 h-9 rounded-xl border border-[var(--border)] text-theme text-xs font-semibold hover:bg-accent transition-colors"
        >
          <History className="w-3.5 h-3.5" />
          Audit
        </button>
      </div>

      {/* ── Contact info ── */}
      <SectionLabel>Contact Information</SectionLabel>
      <div className="bg-card border border-[var(--border)] rounded-xl px-3 divide-y divide-[var(--border)]">
        <InfoRow
          icon={Phone}
          label="Phone"
          value={user.phone}
          href={user.phone ? `tel:${user.phone}` : undefined}
        />
        <InfoRow
          icon={Mail}
          label="Email"
          value={user.email}
          href={user.email ? `mailto:${user.email}` : undefined}
        />
        <InfoRow
          icon={CreditCard}
          label="CNIC"
          value={user.cnic}
          mono
          missing={!user.cnic}
        />
      </div>

      {/* ── Personal details ── */}
      <SectionLabel>Personal Details</SectionLabel>
      <div className="bg-card border border-[var(--border)] rounded-xl px-3 divide-y divide-[var(--border)]">
        <InfoRow
          icon={Calendar}
          label="Date of Birth"
          value={formatDate(user.dob)}
          missing={!user.dob}
        />
        <InfoRow
          icon={User}
          label="Gender"
          value={user.gender}
          missing={!user.gender}
        />
        <InfoRow
          icon={Shield}
          label="Nationality"
          value={user.nationality}
          missing={!user.nationality}
        />
      </div>

      {/* ── Address ── */}
      <SectionLabel>Address</SectionLabel>
      <div className="bg-card border border-[var(--border)] rounded-xl px-3 divide-y divide-[var(--border)]">
        <InfoRow
          icon={MapPin}
          label="Street"
          value={user.address?.line}
          missing={!user.address?.line}
        />
        <InfoRow
          icon={MapPin}
          label="City"
          value={user.address?.city}
          missing={!user.address?.city}
        />
        <InfoRow
          icon={MapPin}
          label="Province"
          value={user.address?.province}
          missing={!user.address?.province}
        />
        <InfoRow
          icon={MapPin}
          label="Country"
          value={user.address?.country ?? "Pakistan"}
        />
        <InfoRow
          icon={MapPin}
          label="Postal Code"
          value={user.address?.postalCode}
          missing={!user.address?.postalCode}
        />
      </div>

      {/* ── Emergency contact ── */}
      {user.emergencyContact && (
        <>
          <SectionLabel>Emergency Contact</SectionLabel>
          <div className="bg-card border border-[var(--border)] rounded-xl px-3 divide-y divide-[var(--border)]">
            <InfoRow
              icon={User}
              label="Name"
              value={user.emergencyContact.name}
            />
            <InfoRow
              icon={UserCog}
              label="Relationship"
              value={user.emergencyContact.relationship}
            />
            <InfoRow
              icon={Phone}
              label="Phone"
              value={user.emergencyContact.phone}
              href={
                user.emergencyContact.phone
                  ? `tel:${user.emergencyContact.phone}`
                  : undefined
              }
            />
            {user.emergencyContact.email && (
              <InfoRow
                icon={Mail}
                label="Email"
                value={user.emergencyContact.email}
                href={`mailto:${user.emergencyContact.email}`}
              />
            )}
            {user.emergencyContact.address && (
              <InfoRow
                icon={MapPin}
                label="Address"
                value={user.emergencyContact.address}
              />
            )}
          </div>
        </>
      )}

      {/* ── Account meta ── */}
      <SectionLabel>Account</SectionLabel>
      <div className="bg-card border border-[var(--border)] rounded-xl px-3 divide-y divide-[var(--border)]">
        <InfoRow
          icon={Calendar}
          label="Joined"
          value={formatDate(user.userCreatedAt)}
        />
        <InfoRow
          icon={Clock}
          label="Profile Updated"
          value={formatDate(user.profileUpdatedAt)}
        />
      </div>
    </div>
  );
}
