// // src/layout/auth/AuthLayout.jsx
import { Outlet, useLocation, Link, useNavigate } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import { useEffect } from "react";
import { useSelector } from "react-redux";
import PageTransition from "@/styles/animations/PageTransition";
import { setNavigate } from "@/utils/navigation";

// ⬇️ TODO: Replace with your actual logo from assets
// import logo from "@/assets/images/logo.png";

/* ============================================
   AUTH LAYOUT
   - Split panel: left branding + right form
   - Matches reference image aesthetic
   - Switches between /auth/login and /auth/signup
============================================ */
export default function AuthLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, sessionRestored } = useSelector((state) => state.auth);

  // Inject navigate into utility for use in axios interceptors
  useEffect(() => {
    setNavigate(navigate);
  }, [navigate]);

  // Redirect if already authenticated (but wait for session restore to complete)
  useEffect(() => {
    // Don't redirect until we know the auth state for sure
    if (!sessionRestored) return;
    
    if (isAuthenticated) {
      console.log("🔐 [AuthLayout] User is authenticated, redirecting to home");
      navigate("/", { replace: true });
    }
  }, [isAuthenticated, sessionRestored, navigate]);

  const isLogin = location.pathname === "/auth/login";
  const isSignup = location.pathname === "/auth/signup";

  // Show loading state while checking authentication status
  if (!sessionRestored) {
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

  return (
    <div className="min-h-screen w-full flex">
      {/* ============================================
          LEFT PANEL — Branding
      ============================================ */}
      <div
        className="hidden lg:flex lg:w-5/12 flex-col justify-between p-10 relative overflow-hidden"
        style={{ background: "var(--primary)" }}
      >
        {/* Decorative circles */}
        <div
          className="absolute -top-16 -left-16 w-64 h-64 rounded-full opacity-20"
          style={{ background: "var(--secondary)" }}
        />
        <div
          className="absolute -bottom-20 -right-12 w-80 h-80 rounded-full opacity-15"
          style={{ background: "var(--accent)" }}
        />
        <div
          className="absolute top-1/2 -translate-y-1/2 -right-8 w-40 h-40 rounded-full opacity-10"
          style={{ background: "white" }}
        />

        {/* Logo */}
        <div className="relative z-10 flex items-center gap-3">
          {/* TODO: Swap <div> below with <img src={logo} className="w-8 h-8" alt="TourDe North" /> */}
          <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center">
            <span className="text-white font-heading font-bold text-sm">T</span>
          </div>
          <span className="font-heading font-semibold text-white text-lg tracking-wide">
            TourDe North
          </span>
        </div>

        {/* Main message */}
        <div className="relative z-10 space-y-6">
          <div className="space-y-3">
            <h1 className="font-heading text-4xl font-bold text-white leading-tight">
              {isLogin ? "Welcome Back!" : "Start Your Journey"}
            </h1>
            <p className="text-white/75 text-base leading-relaxed max-w-xs">
              {isLogin
                ? "To stay connected, please log in with your personal info."
                : "Discover places, find trusted stays, and travel with confidence — all in one app."}
            </p>
          </div>

          {/* Switch CTA */}
          <div className="pt-2">
            {isLogin ? (
              <div className="space-y-2">
                <p className="text-white/60 text-sm">Don't have an account?</p>
                <Link
                  to="/auth/signup"
                  className="inline-flex items-center justify-center px-8 py-3 rounded-full border-2 border-white text-white font-heading font-semibold text-sm tracking-wide transition-all duration-200 hover:bg-white hover:text-[var(--primary)]"
                >
                  SIGN UP
                </Link>
              </div>
            ) : (
              <div className="space-y-2">
                <p className="text-white/60 text-sm">Already have an account?</p>
                <Link
                  to="/auth/login"
                  className="inline-flex items-center justify-center px-8 py-3 rounded-full border-2 border-white text-white font-heading font-semibold text-sm tracking-wide transition-all duration-200 hover:bg-white hover:text-[var(--primary)]"
                >
                  SIGN IN
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Bottom tag */}
        <p className="relative z-10 text-white/40 text-xs">
          © {new Date().getFullYear()} TourDe North — Built for safer travel.
        </p>
      </div>

      {/* ============================================
          RIGHT PANEL — Form
      ============================================ */}
      <div className="flex-1 flex flex-col bg-theme min-h-0">
        {/* Mobile header (only on small screens) */}
        <div
          className="lg:hidden flex items-center justify-between px-5 py-4 border-b border-[var(--border)]"
        >
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: "var(--primary)" }}>
              <span className="text-white font-bold text-xs">T</span>
            </div>
            <span className="font-heading font-semibold text-theme text-base">
              TourDe North
            </span>
          </div>

          {/* Mobile toggle */}
          {isLogin ? (
            <Link
              to="/auth/signup"
              className="text-sm font-medium text-[var(--primary)] hover:underline"
            >
              Sign up
            </Link>
          ) : (
            <Link
              to="/auth/login"
              className="text-sm font-medium text-[var(--primary)] hover:underline"
            >
              Sign in
            </Link>
          )}
        </div>

        {/* Form area */}
        <div className="flex-1 flex items-center justify-center px-5 py-10 sm:px-10 overflow-y-auto">
          <div className="w-full max-w-md">
            <AnimatePresence mode="wait">
              <PageTransition key={location.pathname}>
                <Outlet />
              </PageTransition>
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Invisible recaptcha container — required by Firebase */}
      <div id="recaptcha-container" />
    </div>
  );
}