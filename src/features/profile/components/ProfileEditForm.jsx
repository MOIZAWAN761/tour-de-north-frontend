//


// src/features/profile/components/ProfileEditForm.jsx
//
// CRITICAL FIX — emergencyContact field registration:
//
//   ❌ WRONG (old code): register("emergencyContact.name")
//      with defaultValues: { "emergencyContact.name": "..." }
//      → react-hook-form treats this as a LITERAL key, produces:
//        { "emergencyContact.name": "Fatima" }  ← flat, not nested
//
//   ✅ CORRECT (this code): register("emergencyContact.name")
//      with defaultValues: { emergencyContact: { name: "..." } }
//      → react-hook-form dot-notation produces:
//        { emergencyContact: { name: "Fatima" } }  ← nested, backend-ready
//
// The backend PATCH /api/profile/me expects:
//   { name, dob, gender, nationality, addressLine, city, province,
//     country, postalCode, emergencyContact: { name, relationship,
//     phone, email, address } }

import { useEffect, useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { X, Save, User, Phone, Mail, CreditCard } from "lucide-react";
import { Button   } from "@/components/ui/button";
import { Input    } from "@/components/ui/input";
import { Label    } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { updateProfileSchema } from "../validations/profile.validation";
import {
  GENDER_OPTIONS,
  PROVINCE_OPTIONS,
  COUNTRY_OPTIONS,
} from "../config/profileFormConfig";

/* ── helpers ─────────────────────────────────────────────────────────────── */
function FieldError({ message }) {
  if (!message) return null;
  return <p className="text-red-500 text-xs mt-1">{message}</p>;
}

const INPUT = "bg-card border-[var(--border)] text-theme placeholder:text-muted focus:border-[var(--primary)]";

function ReadOnlyField({ icon: Icon, label, value }) {
  return (
    <div className="space-y-1">
      <Label className="text-xs font-medium text-theme">{label}</Label>
      <div className="relative">
        <Icon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted pointer-events-none" />
        <Input
          value={value || ""}
          readOnly
          disabled
          className={cn(INPUT, "pl-9 h-9 bg-[var(--border)]/30 cursor-not-allowed")}
        />
      </div>
      <p className="text-[10px] text-muted">Cannot be changed</p>
    </div>
  );
}

/* ── Emergency Contact section ───────────────────────────────────────────── */
//
// register("emergencyContact.name") with the nested defaultValues below
// makes react-hook-form produce { emergencyContact: { name: "..." } }
// which is exactly the shape the backend expects.
//
function EmergencyContactSection({ register, errors }) {
  const ecErrors = errors?.emergencyContact || {};
  return (
    <div className="p-3 rounded-xl border border-[var(--border)] bg-[var(--primary)]/5">
      <h4 className="text-xs font-semibold text-[var(--primary)] mb-3">
        Emergency Contact
      </h4>
      <div className="space-y-3">

        <div>
          <Label className="text-xs font-medium text-theme">Contact Name</Label>
          <div className="relative mt-1">
            <User className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted pointer-events-none" />
            <Input
              {...register("emergencyContact.name")}
              placeholder="Emergency contact person"
              className={cn(INPUT, "pl-9 h-9")}
            />
          </div>
          <FieldError message={ecErrors.name?.message} />
        </div>

        <div>
          <Label className="text-xs font-medium text-theme">Relationship</Label>
          <div className="relative mt-1">
            <Input
              {...register("emergencyContact.relationship")}
              placeholder="e.g. Spouse, Brother"
              className={cn(INPUT, "h-9")}
            />
          </div>
          <FieldError message={ecErrors.relationship?.message} />
        </div>

        <div>
          <Label className="text-xs font-medium text-theme">Phone</Label>
          <div className="relative mt-1">
            <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted pointer-events-none" />
            <Input
              {...register("emergencyContact.phone")}
              type="tel"
              placeholder="03XXXXXXXXX"
              className={cn(INPUT, "pl-9 h-9")}
            />
          </div>
          <FieldError message={ecErrors.phone?.message} />
        </div>

        <div>
          <Label className="text-xs font-medium text-theme">Email</Label>
          <div className="relative mt-1">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted pointer-events-none" />
            <Input
              {...register("emergencyContact.email")}
              type="email"
              placeholder="emergency@example.com"
              className={cn(INPUT, "pl-9 h-9")}
            />
          </div>
          <FieldError message={ecErrors.email?.message} />
        </div>

        <div>
          <Label className="text-xs font-medium text-theme">Address</Label>
          <Input
            {...register("emergencyContact.address")}
            placeholder="Emergency contact address"
            className={cn(INPUT, "mt-1 h-9")}
          />
          <FieldError message={ecErrors.address?.message} />
        </div>

      </div>
    </div>
  );
}

/* ── Main component ──────────────────────────────────────────────────────── */
export default function ProfileEditForm({
  profile,
  onSubmit,
  onCancel,
  isSubmitting = false,
}) {
  // ── Default values — MUST use nested object for emergencyContact ─────────
  //
  // react-hook-form resolves dot-notation register() paths against
  // the defaultValues object, so emergencyContact must be a real
  // nested object here, NOT flat "emergencyContact.name" keys.
  //
  const defaultValues = useMemo(
    () => ({
      // Users table
      name: profile?.name || "",

      // Profile table
      dob:         profile?.dob         || "",
      gender:      profile?.gender      || "",
      nationality: profile?.nationality || "",

      // Address — sent as flat keys to backend
      addressLine: profile?.address?.line       || "",
      city:        profile?.address?.city       || "",
      province:    profile?.address?.province   || "",
      country:     profile?.address?.country    || "Pakistan",
      postalCode:  profile?.address?.postalCode || "",

      // Emergency contact — NESTED object (not dot-notation keys)
      emergencyContact: {
        name:         profile?.emergencyContact?.name         || "",
        relationship: profile?.emergencyContact?.relationship || "",
        phone:        profile?.emergencyContact?.phone        || "",
        email:        profile?.emergencyContact?.email        || "",
        address:      profile?.emergencyContact?.address      || "",
      },
    }),
    [profile],
  );

  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
    reset,
  } = useForm({
    resolver: zodResolver(updateProfileSchema),
    mode: "onChange",
    defaultValues,
  });

  useEffect(() => {
    reset(defaultValues);
  }, [defaultValues, reset]);

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">

      {/* Read-only fields */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <ReadOnlyField icon={Mail}       label="Email" value={profile?.email} />
        <ReadOnlyField icon={Phone}      label="Phone" value={profile?.phone} />
        <ReadOnlyField icon={CreditCard} label="CNIC"  value={profile?.cnic}  />
      </div>

      <Separator />

      {/* Editable name */}
      <div>
        <Label className="text-sm font-medium text-theme">
          Full Name <span className="text-muted text-xs ml-1">(editable)</span>
        </Label>
        <div className="relative mt-1">
          <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted pointer-events-none" />
          <Input
            {...register("name")}
            placeholder="Enter your full name"
            className={cn(INPUT, "pl-9 h-10")}
          />
        </div>
        <FieldError message={errors.name?.message} />
      </div>

      {/* Personal Details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label className="text-xs font-medium text-theme">Date of Birth</Label>
          <Input
            {...register("dob")}
            type="date"
            className={cn(INPUT, "mt-1 h-9")}
          />
          <FieldError message={errors.dob?.message} />
        </div>

        <div>
          <Label className="text-xs font-medium text-theme">Gender</Label>
          <select
            {...register("gender")}
            className="w-full mt-1 h-9 rounded-md border border-[var(--border)] bg-card px-3 text-sm text-theme"
          >
            <option value="">Select gender</option>
            {GENDER_OPTIONS.map((opt) => (
              <option key={opt.id} value={opt.id}>{opt.label}</option>
            ))}
          </select>
          <FieldError message={errors.gender?.message} />
        </div>

        <div>
          <Label className="text-xs font-medium text-theme">Nationality</Label>
          <Input
            {...register("nationality")}
            placeholder="e.g. Pakistani"
            className={cn(INPUT, "mt-1 h-9")}
          />
          <FieldError message={errors.nationality?.message} />
        </div>
      </div>

      {/* Address */}
      <div className="space-y-3">
        <h4 className="text-xs font-semibold text-muted uppercase tracking-wider">
          Address
        </h4>

        <div>
          <Label className="text-xs font-medium text-theme">Street Address</Label>
          <Input
            {...register("addressLine")}
            placeholder="House/Street address"
            className={cn(INPUT, "mt-1 h-9")}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label className="text-xs font-medium text-theme">City</Label>
            <Input
              {...register("city")}
              placeholder="e.g. Islamabad"
              className={cn(INPUT, "mt-1 h-9")}
            />
          </div>
          <div>
            <Label className="text-xs font-medium text-theme">Province</Label>
            <select
              {...register("province")}
              className="w-full mt-1 h-9 rounded-md border border-[var(--border)] bg-card px-3 text-sm text-theme"
            >
              <option value="">Select province</option>
              {PROVINCE_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>{opt.label}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label className="text-xs font-medium text-theme">Country</Label>
            <select
              {...register("country")}
              className="w-full mt-1 h-9 rounded-md border border-[var(--border)] bg-card px-3 text-sm text-theme"
            >
              {COUNTRY_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>{opt.label}</option>
              ))}
            </select>
          </div>
          <div>
            <Label className="text-xs font-medium text-theme">Postal Code</Label>
            <Input
              {...register("postalCode")}
              placeholder="e.g. 44000"
              className={cn(INPUT, "mt-1 h-9")}
            />
          </div>
        </div>
      </div>

      {/* Emergency Contact */}
      <EmergencyContactSection register={register} errors={errors} />

      {/* Actions */}
      <div className="flex gap-3 pt-2">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          className="flex-1 h-10 border-[var(--border)] text-theme gap-2"
        >
          <X className="w-4 h-4" />
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={!isValid || isSubmitting}
          className="flex-1 h-10 bg-[var(--primary)] text-white gap-2"
        >
          {isSubmitting ? (
            <>
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Save className="w-4 h-4" />
              Save Changes
            </>
          )}
        </Button>
      </div>
    </form>
  );
}