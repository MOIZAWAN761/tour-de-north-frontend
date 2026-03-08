// src/components/RoleBasedRedirect.jsx
import { Navigate } from "react-router-dom";
import { useSelector } from "react-redux";

/* ============================================
   ROLE-BASED REDIRECT
   Sends authenticated users to their role-specific default page:
   - user → / (home)
   - admin, police → /admin (dashboard)
   - superadmin → /superadmin (dashboard)
============================================ */
export default function RoleBasedRedirect() {
  const { user, isAuthenticated } = useSelector((s) => s.auth);

  if (!isAuthenticated || !user) {
    return <Navigate to="/auth/login" replace />;
  }

  const role = user.role;

  console.log("🎯 [RoleBasedRedirect] Redirecting user with role:", role);

  // Route users to their default landing page
  switch (role) {
    case "superadmin":
      return <Navigate to="/superadmin" replace />;

    case "admin":
    case "police":
      return <Navigate to="/admin" replace />;

    case "user":
    default:
      return <Navigate to="/home" replace />;
  }
}
