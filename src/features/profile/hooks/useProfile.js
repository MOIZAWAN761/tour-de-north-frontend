//

// src/features/profile/hooks/useProfile.js
//
// Manages own profile data and update operations.
//
// KEY FIX — form → API shape transformation:
//   ProfileEditForm uses react-hook-form with dot-notation keys for
//   emergency contact (e.g. "emergencyContact.name").  React Hook Form
//   with register() on flat dot-notation keys produces a NESTED object
//   { emergencyContact: { name, relationship, phone, email, address } }
//   which is exactly what the backend expects — BUT it also sends
//   address as flat keys: addressLine, city, province, country, postalCode.
//   This hook ensures the body sent to PATCH /api/profile/me is always
//   in the exact shape the backend validates.

import { useMemo } from "react";
import { useSelector } from "react-redux";
import {
  useGetProfileQuery,
  useUpdateProfileMutation,
} from "@/store/api/profileApi";
import { toast } from "sonner";

export function useProfile() {
  const { user: authUser } = useSelector((state) => state.auth);

  const {
    data,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useGetProfileQuery();

  const [updateProfile, { isLoading: isUpdating }] = useUpdateProfileMutation();

  // ── Formatted profile data ───────────────────────────────────────────────
  const profile = useMemo(() => {
    if (!data?.data) return null;

    const raw = data.data;

    return {
      // Users table
      id:            raw.id           || authUser?.id,
      userId:        raw.userId       || authUser?.id,
      name:          raw.name         || authUser?.name  || "",
      email:         raw.email        || authUser?.email || "",
      phone:         raw.phone        || authUser?.phone || "",
      cnic:          raw.cnic         || "",
      role:          raw.role         || authUser?.role  || "user",
      phoneVerified: raw.phoneVerified  ?? false,
      emailVerified: raw.emailVerified  ?? false,
      userCreatedAt: raw.userCreatedAt,

      // Profile table
      profileImage: raw.profileImage  || null,
      dob:          raw.dob           || "",
      gender:       raw.gender        || "",
      nationality:  raw.nationality   || "",

      // Address — backend returns { line, city, province, country, postalCode }
      address: raw.address || {
        line:       "",
        city:       "",
        province:   "",
        country:    "Pakistan",
        postalCode: "",
      },

      // Emergency contact — backend returns null or object
      emergencyContact: raw.emergencyContact || null,

      // Timestamps
      profileCreatedAt: raw.profileCreatedAt,
      profileUpdatedAt: raw.profileUpdatedAt,
    };
  }, [data, authUser]);

  // ── Whether user has filled any profile data ─────────────────────────────
  const hasProfileData = useMemo(() => {
    if (!profile) return false;
    return !!(
      profile.dob             ||
      profile.gender          ||
      profile.nationality     ||
      profile.address?.line   ||
      profile.address?.city   ||
      profile.emergencyContact
    );
  }, [profile]);

  // ── Initials for avatar fallback ─────────────────────────────────────────
  const initials = useMemo(() => {
    if (!profile?.name) return "U";
    return profile.name
      .trim()
      .split(/\s+/)
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  }, [profile?.name]);

  // ── handleUpdate ─────────────────────────────────────────────────────────
  //
  // ProfileEditForm (react-hook-form) produces this shape when submitted:
  //
  //   {
  //     name, dob, gender, nationality,
  //     addressLine, city, province, country, postalCode,   ← flat address keys
  //     emergencyContact: {                                  ← nested object
  //       name, relationship, phone, email, address
  //     }
  //   }
  //
  // This matches EXACTLY what the backend PATCH /api/profile/me expects.
  // We just strip empty strings so the backend doesn't receive empty
  // optional fields (which would overwrite existing data with "").
  //
  const handleUpdate = async (formValues) => {
    // Build the body — omit fields that are empty strings so we don't
    // accidentally blank-out existing data the user didn't touch.
    const body = {};

    const scalarFields = [
      "name", "dob", "gender", "nationality",
      "addressLine", "city", "province", "country", "postalCode",
    ];

    scalarFields.forEach((key) => {
      const val = formValues[key];
      // Keep intentional empty string for country (default "Pakistan") but
      // skip truly empty optional fields to avoid overwriting with ""
      if (val !== undefined && val !== "") {
        body[key] = val;
      } else if (key === "country" && val === "") {
        body[key] = "Pakistan"; // fallback default
      }
    });

    // Emergency contact — only include if at least one sub-field is filled
    const ec = formValues.emergencyContact;
    if (ec && typeof ec === "object") {
      const ecClean = {};
      ["name", "relationship", "phone", "email", "address"].forEach((k) => {
        if (ec[k] !== undefined && ec[k] !== "") {
          ecClean[k] = ec[k];
        }
      });
      if (Object.keys(ecClean).length > 0) {
        body.emergencyContact = ecClean;
      }
    }

    try {
      const result = await updateProfile(body).unwrap();
      toast.success("Profile updated successfully");
      return result;
    } catch (error) {
      const message = error?.data?.message || "Failed to update profile";
      toast.error(message);
      throw error;
    }
  };

  return {
    profile,
    initials,
    hasProfileData,
    isLoading,
    isFetching,
    isError,
    isUpdating,
    refetch,
    updateProfile: handleUpdate,
  };
}