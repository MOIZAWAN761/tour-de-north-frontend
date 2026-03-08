import { useSelector } from "react-redux";

/**
 * usePermissions
 *
 * Single source of truth for role-based access control.
 * All role checks across the entire app go through here.
 * Never scatter user.role === 'admin' across components.
 *
 * Usage:
 *   const { canEdit, canDelete, isAdmin } = usePermissions()
 */
export function usePermissions() {
  const { user } = useSelector((state) => state.auth);
  const role = user?.role ?? null;

  return {
    // ── Raw role checks ──────────────────────────────────
    isUser: role === "user",
    isPolice: role === "police",
    isAdmin: role === "admin",
    isSuperadmin: role === "superadmin",

    // ── Grouped checks (most used) ───────────────────────

    // Anyone authenticated
    isAuthenticated: !!role,

    // Admin panel access (admin + superadmin + police)
    isAdminPanel: ["admin", "superadmin", "police"].includes(role),

    // Can manage content (create / edit / delete)
    canEdit: ["admin", "superadmin"].includes(role),
    canDelete: ["admin", "superadmin"].includes(role),
    // canCreate: ["admin", "superadmin"].includes(role),
    canCreate: ["admin", "superadmin"].includes(role),

    // Places / Hotels / Jeeps specific
    canSave: role === "user",
    canChangeSafety: ["admin", "superadmin", "police"].includes(role),
    canChangeStatus: ["admin", "superadmin"].includes(role),
    canViewAudit: ["admin", "superadmin"].includes(role),
    canManageImages: ["admin", "superadmin"].includes(role),

    // SOS specific
    canAcknowledgeSos: ["admin", "superadmin", "police"].includes(role),
    canResolveSos: ["admin", "superadmin", "police"].includes(role),

    // Lost & Found specific
    canResolveCase: ["admin", "superadmin", "police"].includes(role),
    canViewAllCases: ["admin", "superadmin", "police"].includes(role),
    canViewMatches: ["admin", "superadmin", "police"].includes(role),

    // Users management
    canManageUsers: ["admin", "superadmin"].includes(role),
    canUpdateRoles: role === "superadmin",

    // Notifications
    canBroadcast: ["admin", "superadmin"].includes(role),

    // Analytics (superadmin only)
    canViewAnalytics: role === "superadmin",
    canViewTopAdmins: role === "superadmin",

    // Raw role value — use sparingly, prefer named checks above
    role,
  };
}
