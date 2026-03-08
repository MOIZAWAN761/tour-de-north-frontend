// src/features/jeeps/config/jeepFormConfig.js

export const REGIONS = [
  { id: "Kaghan", label: "Kaghan" },
  { id: "Naran", label: "Naran" },
  { id: "Shogran", label: "Shogran" },
];

export const SORT_OPTIONS = [
  { id: "created_at", label: "Newest First" },
  { id: "name", label: "Name (A-Z)" },
  { id: "view_count", label: "Most Viewed" },
  { id: "average_rating", label: "Top Rated" },
  { id: "capacity", label: "Capacity" },
  { id: "region", label: "Region" },
];

export const DRIVER_SORT_OPTIONS = [
  { id: "created_at", label: "Newest First" },
  { id: "full_name", label: "Name (A-Z)" },
  { id: "cnic", label: "CNIC" },
];

export const VEHICLE_TYPES = [
  { id: "Land Cruiser", label: "Land Cruiser" },
  { id: "Hilux", label: "Hilux" },
  { id: "Pajero", label: "Pajero" },
  { id: "Defender", label: "Defender" },
  { id: "Surf", label: "Surf" },
  { id: "Prado", label: "Prado" },
  { id: "Other", label: "Other" },
];

// Seat capacity buckets for filter pills
export const CAPACITY_FILTERS = [
  { id: "1-4", label: "1-4 seats", min: 1, max: 4 },
  { id: "5-8", label: "5-8 seats", min: 5, max: 8 },
  { id: "9-12", label: "9-12 seats", min: 9, max: 12 },
  { id: "13+", label: "13+ seats", min: 13, max: 50 },
];
