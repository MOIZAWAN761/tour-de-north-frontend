// src/features/lostFound/config/lostFoundConfig.js

export const ITEM_CATEGORIES = [
  { id: "Wallet", label: "Wallet", icon: "💰" },
  { id: "Phone", label: "Phone", icon: "📱" },
  { id: "Documents", label: "Documents", icon: "📄" },
  { id: "Keys", label: "Keys", icon: "🔑" },
  { id: "Bag", label: "Bag", icon: "👜" },
  { id: "Jewelry", label: "Jewelry", icon: "💍" },
  { id: "Electronics", label: "Electronics", icon: "💻" },
  { id: "Clothing", label: "Clothing", icon: "👕" },
  { id: "Accessories", label: "Accessories", icon: "🕶️" },
  { id: "Vehicle", label: "Vehicle", icon: "🚗" },
  { id: "Pet", label: "Pet", icon: "🐾" },
  { id: "Other", label: "Other", icon: "📦" },
];

export const LOST_STATUSES = [
  { id: "active", label: "Active", color: "bg-emerald-100 text-emerald-700" },
  { id: "resolved", label: "Resolved", color: "bg-blue-100 text-blue-700" },
  { id: "expired", label: "Expired", color: "bg-gray-100 text-gray-500" },
];

export const FOUND_STATUSES = [
  { id: "active", label: "Active", color: "bg-emerald-100 text-emerald-700" },
  { id: "resolved", label: "Resolved", color: "bg-blue-100 text-blue-700" },
  {
    id: "transferred",
    label: "Transferred",
    color: "bg-amber-100 text-amber-700",
  },
];

export const RESOLUTION_TYPES = [
  { id: "returned_to_owner", label: "Returned to Owner" },
  { id: "claimed_at_station", label: "Claimed at Station" },
  { id: "false_claim", label: "False Claim" },
  { id: "donated", label: "Donated" },
  { id: "disposed", label: "Disposed" },
  { id: "transferred", label: "Transferred" },
];

export const SORT_OPTIONS = [
  { id: "created_at", label: "Date Reported" },
  { id: "lost_date", label: "Date Lost" },
  { id: "found_date", label: "Date Found" },
  { id: "item_name", label: "Item Name" },
  { id: "claim_count", label: "Most Claimed" },
];

// Category icon helper
export function getCategoryIcon(category) {
  return ITEM_CATEGORIES.find((c) => c.id === category)?.icon ?? "📦";
}

// Status color helper — works for both lost and found
export function getStatusColor(status) {
  const all = [...LOST_STATUSES, ...FOUND_STATUSES];
  return all.find((s) => s.id === status)?.color ?? "bg-gray-100 text-gray-500";
}
