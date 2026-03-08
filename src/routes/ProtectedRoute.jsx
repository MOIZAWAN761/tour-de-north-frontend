// src/routes/ProtectedRoute.jsx
import { useSelector } from "react-redux";
import { Navigate, useLocation } from "react-router-dom";

/* ============================================
   PROTECTED ROUTE
   - Shows loading spinner while session is being restored from localStorage
   - Redirects to /auth/login if not authenticated
   - Checks required role(s) after user is loaded
   - Preserves intended location for redirect after login
============================================ */
export default function ProtectedRoute({ children, requiredRole = null }) {
  const { isAuthenticated, user, sessionRestored } = useSelector((s) => s.auth);
  const location = useLocation();

  /* ---------- Loading: session restore in progress ---------- */
  // Wait until we've checked localStorage and attempted refresh (if needed)
  if (!sessionRestored) {
    console.log("⏳ [ProtectedRoute] Waiting for session restore...");
    return (
      <div className="min-h-screen flex items-center justify-center bg-theme">
        <div className="flex flex-col items-center gap-4">
          <div
            className="w-8 h-8 rounded-full border-2 border-t-transparent animate-spin"
            style={{
              borderColor: "var(--primary)",
              borderTopColor: "transparent",
            }}
          />
          <p className="text-sm text-muted font-medium">Loading...</p>
        </div>
      </div>
    );
  }

  /* ---------- Not logged in ---------- */
  if (!isAuthenticated) {
    console.log(
      "🚫 [ProtectedRoute] Not authenticated. Redirecting to /auth/login",
    );
    return <Navigate to="/auth/login" state={{ from: location }} replace />;
  }

  /* ---------- Role check ---------- */
  if (requiredRole) {
    const roles = Array.isArray(requiredRole) ? requiredRole : [requiredRole];
    const userRole = user?.role;

    console.log("🔒 [ProtectedRoute] Role check:", {
      path: location.pathname,
      userRole,
      requiredRoles: roles,
      hasAccess: userRole && roles.includes(userRole),
    });

    if (!userRole) {
      // User object not loaded yet but isAuthenticated=true and sessionRestored=true
      // This shouldn't happen but handle gracefully
      console.error(
        "❌ [ProtectedRoute] user is null but isAuthenticated=true and sessionRestored=true!",
      );
      console.error(
        "   This indicates the refresh response didn't include user object",
      );
      return <Navigate to="/unauthorized" replace />;
    }

    if (!roles.includes(userRole)) {
      console.log(
        "🚫 [ProtectedRoute] Access denied. User role:",
        userRole,
        "| Required:",
        roles,
      );
      return <Navigate to="/unauthorized" replace />;
    }
  }

  console.log("✅ [ProtectedRoute] Access granted to", location.pathname);
  return children;
}
