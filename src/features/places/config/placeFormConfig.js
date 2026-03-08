// src/features/places/config/placeFormConfig.js
import {
  MapPin,
  FileText,
  Tag,
  Navigation,
  Shield,
  MessageSquare,
} from "lucide-react";

export const REGIONS = [
  { id: "Kaghan", label: "Kaghan" },
  { id: "Naran", label: "Naran" },
  { id: "Shogran", label: "Shogran" },
];

export const PLACE_TYPES = [
  { id: "lake", label: "Lake" },
  { id: "waterfall", label: "Waterfall" },
  { id: "viewpoint", label: "Viewpoint" },
  { id: "picnic", label: "Picnic Area" },
  { id: "valley", label: "Valley" },
  { id: "meadow", label: "Meadow" },
  { id: "glacier", label: "Glacier" },
  { id: "forest", label: "Forest" },
  { id: "camping", label: "Camping Site" },
  { id: "historical", label: "Historical Site" },
  { id: "other", label: "Other" },
];

export const SAFETY_STATUSES = [
  { id: "safe", label: "Safe" },
  { id: "caution", label: "Caution" },
  { id: "danger", label: "Danger" },
];

export const SORT_OPTIONS = [
  { id: "created_at", label: "Newest First" },
  { id: "name", label: "Name (A-Z)" },
  { id: "view_count", label: "Most Viewed" },
  { id: "average_rating", label: "Top Rated" },
  { id: "region", label: "Region" },
];

// Form controls for creating/editing a place
// Note: image field is handled separately (not through CommonForm)
// because it requires a custom file input with preview
export const placeFormControls = [
  {
    name: "name",
    label: "Place Name",
    componentType: "input",
    type: "text",
    placeholder: "e.g. Saif ul Malook Lake",
    icon: MapPin,
  },
  {
    name: "description",
    label: "Description",
    componentType: "textarea",
    placeholder: "Describe this place for tourists...",
  },
  {
    name: "region",
    label: "Region",
    componentType: "select",
    placeholder: "Select region",
    options: REGIONS,
  },
  {
    name: "type",
    label: "Place Type",
    componentType: "select",
    placeholder: "Select type",
    options: PLACE_TYPES,
    icon: Tag,
  },
  {
    name: "latitude",
    label: "Latitude",
    componentType: "input",
    type: "text",
    placeholder: "e.g. 34.8756",
    icon: Navigation,
  },
  {
    name: "longitude",
    label: "Longitude",
    componentType: "input",
    type: "text",
    placeholder: "e.g. 73.6953",
    icon: Navigation,
  },
  {
    name: "safetyStatus",
    label: "Safety Status",
    componentType: "select",
    placeholder: "Select safety status",
    options: SAFETY_STATUSES,
    icon: Shield,
  },
  {
    name: "safetyMessage",
    label: "Safety Message",
    componentType: "textarea",
    placeholder: "Optional safety information for tourists...",
    icon: MessageSquare,
  },
];

// Safety status form controls (for inline safety update dialog)
export const safetyFormControls = [
  {
    name: "safetyStatus",
    label: "Safety Status",
    componentType: "select",
    placeholder: "Select safety status",
    options: SAFETY_STATUSES,
    icon: Shield,
  },
  {
    name: "safetyMessage",
    label: "Safety Message",
    componentType: "textarea",
    placeholder: "Describe the safety situation...",
    icon: MessageSquare,
  },
];
