import {
  User,
  MapPin,
  Phone,
  Mail,
  CreditCard,
  Calendar,
  Users,
  Heart,
  PhoneCall,
  MapPinned,
  Globe,
  Hash,
} from "lucide-react";

/* ============================================
   PROFILE FORM CONFIGURATION
   For use with CommonForm component
   
   Structure:
   - Basic Info (name only from users table)
   - Personal Details (from profile table)
   - Address (complete)
   - Emergency Contact (grouped)
============================================ */

export const GENDER_OPTIONS = [
  { id: "male", label: "Male" },
  { id: "female", label: "Female" },
  { id: "other", label: "Other" },
];

export const PROVINCE_OPTIONS = [
  { id: "punjab", label: "Punjab" },
  { id: "sindh", label: "Sindh" },
  { id: "kpk", label: "Khyber Pakhtunkhwa" },
  { id: "balochistan", label: "Balochistan" },
  { id: "gilgit", label: "Gilgit-Baltistan" },
  { id: "kashmir", label: "Azad Kashmir" },
  { id: "ict", label: "Islamabad Capital Territory" },
];

export const COUNTRY_OPTIONS = [
  { id: "Pakistan", label: "Pakistan" },
  { id: "other", label: "Other" },
];

/* ============================================
   PROFILE EDIT FORM CONTROLS
   Used in ProfileEditForm.jsx
============================================ */
export const profileFormControls = [
  // ── Basic Info (from users table) ─────────────────
  {
    name: "name",
    label: "Full Name",
    type: "text",
    placeholder: "Enter your full name",
    icon: User,
    componentType: "input",
    colSpan: 2, // Full width
  },

  // ── Personal Details (from profile table) ─────────
  {
    name: "dob",
    label: "Date of Birth",
    type: "date",
    placeholder: "YYYY-MM-DD",
    icon: Calendar,
    componentType: "input",
  },

  {
    name: "gender",
    label: "Gender",
    componentType: "select",
    options: GENDER_OPTIONS,
    placeholder: "Select gender",
  },

  {
    name: "nationality",
    label: "Nationality",
    type: "text",
    placeholder: "e.g. Pakistani",
    icon: Globe,
    componentType: "input",
  },

  // ── Address Section ───────────────────────────────
  {
    name: "addressLine",
    label: "Street Address",
    type: "text",
    placeholder: "House/Street address",
    icon: MapPin,
    componentType: "input",
    colSpan: 2,
  },

  {
    name: "city",
    label: "City",
    type: "text",
    placeholder: "e.g. Islamabad",
    icon: MapPinned,
    componentType: "input",
  },

  {
    name: "province",
    label: "Province",
    componentType: "select",
    options: PROVINCE_OPTIONS,
    placeholder: "Select province",
  },

  {
    name: "country",
    label: "Country",
    componentType: "select",
    options: COUNTRY_OPTIONS,
    placeholder: "Select country",
    defaultValue: "Pakistan",
  },

  {
    name: "postalCode",
    label: "Postal Code",
    type: "text",
    placeholder: "e.g. 44000",
    icon: Hash,
    componentType: "input",
  },

  // ── Emergency Contact (Group) ─────────────────────
  // This is a special group field - CommonForm will need to handle this
  // I'll implement it as separate section in the form component
];

/* ============================================
   READ-ONLY FIELDS CONFIG
   For displaying user table data that can't be edited
============================================ */
export const readOnlyFields = [
  {
    name: "email",
    label: "Email",
    icon: Mail,
  },
  {
    name: "phone",
    label: "Phone",
    icon: Phone,
  },
  {
    name: "cnic",
    label: "CNIC",
    icon: CreditCard,
  },
];

/* ============================================
   EMERGENCY CONTACT SUB-FIELDS
   Used separately since CommonForm doesn't support nested groups
============================================ */
export const emergencyContactFields = [
  {
    name: "emergencyContact.name",
    label: "Contact Name",
    type: "text",
    placeholder: "Emergency contact person",
    icon: User,
    componentType: "input",
  },
  {
    name: "emergencyContact.relationship",
    label: "Relationship",
    type: "text",
    placeholder: "e.g. Spouse, Brother",
    icon: Heart,
    componentType: "input",
  },
  {
    name: "emergencyContact.phone",
    label: "Phone",
    type: "tel",
    placeholder: "+92XXXXXXXXXX",
    icon: PhoneCall,
    componentType: "input",
  },
  {
    name: "emergencyContact.email",
    label: "Email",
    type: "email",
    placeholder: "emergency@example.com",
    icon: Mail,
    componentType: "input",
  },
  {
    name: "emergencyContact.address",
    label: "Address",
    type: "text",
    placeholder: "Emergency contact address",
    icon: MapPin,
    componentType: "input",
    colSpan: 2,
  },
];
