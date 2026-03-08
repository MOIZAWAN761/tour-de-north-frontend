import {
  Home,
  MapPin,
  Hotel,
  Truck,
  Search,
  LayoutDashboard,
  Siren,
  Users,
  Bell,
  BarChart3,
  CloudSun,
  MessageCircle,
  BookUserIcon,
  Megaphone
} from "lucide-react";

/**
 * navigation.js
 *
 * Single source of truth for all navigation links in the app.
 * Used by:
 *   - TopNav        (horizontal nav links)
 *   - AdminLayout   (sidebar groups)
 *   - Future:       mobile bottom tab bar, breadcrumbs, sitemap
 *
 * Structure:
 *   USER_NAV_LINKS        flat array  → TopNav horizontal bar
 *   ADMIN_NAV_LINKS       flat array  → TopNav horizontal bar
 *   SUPERADMIN_NAV_LINKS  flat array  → TopNav horizontal bar
 *
 *   ADMIN_SIDEBAR_LINKS        grouped array → AdminLayout sidebar
 *   POLICE_SIDEBAR_LINKS       grouped array → AdminLayout sidebar
 *   SUPERADMIN_SIDEBAR_LINKS   grouped array → AdminLayout sidebar
 *
 * Each link shape:
 *   {
 *     label:  string        display text
 *     path:   string        route path
 *     icon:   LucideIcon    icon component (not JSX — pass as component)
 *     badge?: string        'sos' = show activeSos count as badge
 *   }
 *
 * Each sidebar group shape:
 *   {
 *     group: string         group label shown above items
 *     items: link[]         links in this group
 *   }
 */

// ════════════════════════════════════════════════════════════
// TOP NAV — flat arrays used in TopNav.jsx horizontal bar
// ════════════════════════════════════════════════════════════

export const USER_NAV_LINKS = [
  { label: "Home", path: "/home", icon: Home },
  { label: "Places", path: "/home/places", icon: MapPin },
  { label: "Hotels", path: "/home/hotels", icon: Hotel },
  { label: "Jeeps", path: "/home/jeeps", icon: Truck },
  { label: "Lost & Found", path: "/home/lost-found", icon: Search },
];

export const ADMIN_NAV_LINKS = [
  { label: "Dashboard", path: "/admin", icon: LayoutDashboard },
  { label: "SOS", path: "/admin/sos", icon: Siren, badge: "sos" },
  { label: "Broadcast", path: "/admin/broadcast", icon: Megaphone },
  { label: "Places", path: "/admin/places", icon: MapPin },
  { label: "Hotels", path: "/admin/hotels", icon: Hotel },
  { label: "Jeeps", path: "/admin/jeeps", icon: Truck },
  { label: "Lost & Found", path: "/admin/lost-found", icon: Search },
];

export const SUPERADMIN_NAV_LINKS = [
  { label: "Dashboard", path: "/superadmin", icon: LayoutDashboard },
  { label: "SOS", path: "/superadmin/sos", icon: Siren, badge: "sos" },
  { label: "Broadcast", path: "/superadmin/broadcast", icon: Megaphone },
  { label: "Users", path: "/superadmin/users", icon: Users },
  { label: "Analytics", path: "/superadmin/analytics", icon: BarChart3 },
];

// ════════════════════════════════════════════════════════════
// SIDEBAR — grouped arrays used in AdminLayout.jsx sidebar
// ════════════════════════════════════════════════════════════

export const POLICE_SIDEBAR_LINKS = [
  {
    group: "Operations",
    items: [
      { label: "Dashboard", path: "/admin", icon: LayoutDashboard },
      { label: "SOS Alerts", path: "/admin/sos", icon: Siren, badge: "sos" },
      { label: "Broadcast", path: "/admin/broadcast", icon: Megaphone },
    ],
  },
  {
    group: "Manage",
    items: [
      { label: "Places", path: "/admin/places", icon: MapPin },
      { label: "Hotels", path: "/admin/hotels", icon: Hotel },
      { label: "Jeeps", path: "/admin/jeeps", icon: Truck },
      { label: "Lost & Found", path: "/admin/lost-found", icon: Search },
    ],
  },
];

export const ADMIN_SIDEBAR_LINKS = [
  {
    group: "Operations",
    items: [
      { label: "Dashboard", path: "/admin", icon: LayoutDashboard },
      { label: "SOS Alerts", path: "/admin/sos", icon: Siren, badge: "sos" },
      { label: "Broadcast", path: "/admin/broadcast", icon: Megaphone },
    ],
  },
  {
    group: "Manage",
    items: [
      { label: "Places", path: "/admin/places", icon: MapPin },
      { label: "Hotels", path: "/admin/hotels", icon: Hotel },
      { label: "Jeeps", path: "/admin/jeeps", icon: Truck },
      { label: "Drivers", path: "/admin/jeep-drivers", icon: BookUserIcon },
      { label: "Lost & Found", path: "/admin/lost-found", icon: Search },
    ],
  },
  {
    group: "Admin",
    items: [
      { label: "Users", path: "/admin/users", icon: Users },
      { label: "Notifications", path: "/admin/notifications", icon: Bell },
    ],
  },
];

export const SUPERADMIN_SIDEBAR_LINKS = [
  {
    group: "Operations",
    items: [
      { label: "Dashboard", path: "/superadmin", icon: LayoutDashboard },
      {
        label: "SOS Alerts",
        path: "/superadmin/sos",
        icon: Siren,
        badge: "sos",
      },
      { label: "Broadcast", path: "/superadmin/broadcast", icon: Megaphone },
    ],
  },
  {
    group: "Manage",
    items: [
      { label: "Places", path: "/superadmin/places", icon: MapPin },
      { label: "Hotels", path: "/superadmin/hotels", icon: Hotel },
      { label: "Jeeps", path: "/superadmin/jeeps", icon: Truck },
      {
        label: "Drivers",
        path: "/superadmin/jeep-drivers",
        icon: BookUserIcon,
      },
      { label: "Lost & Found", path: "/superadmin/lost-found", icon: Search },
    ],
  },
  {
    group: "Admin",
    items: [
      { label: "Users", path: "/superadmin/users", icon: Users },
      { label: "Notifications", path: "/superadmin/notifications", icon: Bell },
      { label: "Analytics", path: "/superadmin/analytics", icon: BarChart3 },
    ],
  },
];

// ════════════════════════════════════════════════════════════
// HELPER — pick nav links by role (used in TopNav)
// ════════════════════════════════════════════════════════════

/**
 * getNavLinks
 * Returns the correct flat nav link array for the given role.
 * Used in TopNav to pick which links to render.
 */
export function getNavLinks(role) {
  if (role === "superadmin") return SUPERADMIN_NAV_LINKS;
  if (role === "admin" || role === "police") return ADMIN_NAV_LINKS;
  return USER_NAV_LINKS;
}

/**
 * getSidebarLinks
 * Returns the correct grouped sidebar links for the given role.
 * Used in AdminLayout to pick which sidebar groups to render.
 */
export function getSidebarLinks(role) {
  if (role === "superadmin") return SUPERADMIN_SIDEBAR_LINKS;
  if (role === "police") return POLICE_SIDEBAR_LINKS;
  if (role === "admin") return ADMIN_SIDEBAR_LINKS;
  return ADMIN_SIDEBAR_LINKS;
}
