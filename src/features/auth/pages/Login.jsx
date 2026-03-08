// // src/features/auth/pages/Login.jsx
import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { Smartphone, AlertTriangle, Phone } from "lucide-react";

import CommonForm from "@/components/common/Form";
import OtpInput from "../components/OtpInput";
import { FadeSlideIn } from "@/styles/animations/PageTransition";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";

import { loginFormControls } from "../config/formConfig";
import { loginSchema } from "../validations/login.validation";
import { loginUser, setLoginStep, setOtpRequired, clearAuthErrors } from "../store/auth.slice";
import { useFirebaseOtp } from "../hooks/useFirebaseOtp";
import { useDeviceId } from "../hooks/useDeviceId";
import { countries } from "../config/countries.constants";

export default function Login() {
  const dispatch = useDispatch();
  const deviceId = useDeviceId();

  const { loading, error: authError, loginStep, otpRequired, otpReason } =
    useSelector((s) => s.auth);

  const [otpValue, setOtpValue] = useState("");
  const [otpComplete, setOtpComplete] = useState(false);
  const [pendingCredentials, setPendingCredentials] = useState(null);

  // OTP phone entry (like signup)
  const [selectedCountry, setSelectedCountry] = useState("pk");
  const [phoneLocal, setPhoneLocal] = useState("");

  const { otpSent, loading: otpLoading, error: otpError, sendOtp, verifyOtp, resetOtp } =
    useFirebaseOtp();

  useEffect(() => {
    dispatch(clearAuthErrors());
  }, [dispatch]);

  const selectedCountryData = countries.find((c) => c.id === selectedCountry);

  /* ---------- Normalize phone for backend (0349... → +92349...) ---------- */
  const normalizePhone = (input) => {
    const digits = input.replace(/\D/g, "");
    
    // Pakistan: 03001234567 → +923001234567
    if (digits.length === 11 && digits.startsWith("0")) {
      return `+92${digits.slice(1)}`;
    }
    
    // Already E.164
    if (digits.length === 12 && digits.startsWith("92")) {
      return `+${digits}`;
    }
    if (digits.startsWith("+")) {
      return digits;
    }
    
    return input; // Email or unrecognized
  };

  /* ---------- Step 1: Try login ---------- */
  const handleLoginSubmit = async (values) => {
    const normalizedIdentifier = normalizePhone(values.identifier);
    
    console.log("🔐 [Login] Submitting:", {
      original: values.identifier,
      normalized: normalizedIdentifier,
      deviceId,
    });
    
    setPendingCredentials({ ...values, identifier: normalizedIdentifier });

    const result = await dispatch(
      loginUser({
        identifier: normalizedIdentifier,
        password: values.password,
        deviceId,
      })
    );

    if (loginUser.fulfilled.match(result)) {
      toast.success("Welcome back! 👋");
      return;
    }

    const payload = result.payload;
    console.log("❌ [Login] Failed:", payload);

    // Backend requires OTP
    if (payload?.code === "auth/otp-required") {
      const reason = payload?.reason;
      
      console.log("📱 [Login] OTP required. Reason:", reason);
      
      dispatch(setOtpRequired({ required: true, reason }));
      dispatch(setLoginStep("otp_phone")); // Show country+phone entry

      toast.info(
        reason === "new_device"
          ? "New device detected. Verify with OTP."
          : "Security check required. Verify with OTP."
      );
      return;
    }

    // Other errors
    if (payload?.message) {
      const remaining = payload?.remainingAttempts;
      toast.error(
        remaining !== undefined
          ? `${payload.message} (${remaining} attempts left)`
          : payload.message
      );
    }
  };

  /* ---------- Send OTP (user entered country+phone) ---------- */
  const handleSendOtp = async () => {
    if (!phoneLocal.trim()) {
      toast.error("Please enter your phone number");
      return;
    }

    const country = countries.find((c) => c.id === selectedCountry);
    if (!country) {
      toast.error("Invalid country selected");
      return;
    }

    // Validate local phone length
    const digits = phoneLocal.replace(/\D/g, "");
    if (digits.length !== country.phoneLength) {
      toast.error(`Phone must be ${country.phoneLength} digits for ${country.label}`);
      return;
    }

    // Build E.164
    const e164Phone = `${country.code}${digits}`;
    console.log("📱 [Login] Sending OTP to:", e164Phone);

    const result = await sendOtp(e164Phone);
    
    if (result.success) {
      dispatch(setLoginStep("otp")); // Move to OTP entry step
      toast.success("OTP sent!");
    } else {
      // IMPORTANT: resetOtp() clears reCAPTCHA so user can retry
      console.error("❌ [Login] OTP send failed. Resetting Firebase state...");
      resetOtp();
      toast.error(result.error || "Failed to send OTP. Please try again.");
    }
  };

  /* ---------- Verify OTP → retry login with token ---------- */
  const handleVerifyOtp = async () => {
    if (!otpComplete) {
      toast.error("Please enter the complete 6-digit OTP");
      return;
    }
    
    console.log("🔢 [Login] Verifying OTP...");
    
    const verifyResult = await verifyOtp(otpValue);
    if (!verifyResult.success) {
      toast.error(verifyResult.error || "OTP verification failed");
      return;
    }

    console.log("✅ [Login] OTP verified. Retrying login...");

    const result = await dispatch(
      loginUser({
        identifier: pendingCredentials.identifier,
        password: pendingCredentials.password,
        deviceId,
        firebaseIdToken: verifyResult.idToken,
      })
    );
    
    if (loginUser.fulfilled.match(result)) {
      toast.success("Verified! Welcome back 👋");
    } else {
      toast.error(result.payload?.message || "Login failed.");
    }
  };

  /* ---------- Reset to login form ---------- */
  const handleBackToForm = () => {
    console.log("↩️ [Login] Back to form");
    resetOtp(); // CRITICAL: Clears Firebase reCAPTCHA
    setOtpValue("");
    setOtpComplete(false);
    setPhoneLocal("");
    setSelectedCountry("pk");
    setPendingCredentials(null);
    dispatch(setLoginStep("form"));
    dispatch(setOtpRequired({ required: false, reason: null }));
    dispatch(clearAuthErrors());
  };

  const isOtpPhoneStep = loginStep === "otp_phone"; // Enter country+phone
  const isOtpStep = loginStep === "otp" && otpSent;  // Enter 6-digit OTP
  const showOtpSlot = isOtpPhoneStep || isOtpStep;

  /* ============================================
     OTP SLOT — country+phone entry OR OTP boxes
  ============================================ */
  const otpSlot = showOtpSlot ? (
    <FadeSlideIn>
      <div className="border-t border-[var(--border)] pt-4 space-y-4">

        {/* Reason banner */}
        <div className="flex items-start gap-3 p-3 rounded-lg bg-[var(--accent)]/10 border border-[var(--accent)]/25">
          {otpReason === "new_device"
            ? <Smartphone className="w-4 h-4 mt-0.5 shrink-0 text-[var(--accent)]" />
            : <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0 text-[var(--accent)]" />
          }
          <p className="text-xs text-theme leading-relaxed">
            {otpReason === "new_device"
              ? "New device detected. Enter your registered phone to verify."
              : "Security check required. Enter your registered phone to verify."}
          </p>
        </div>

        {/* Step 1: Enter country + phone (like signup) */}
        {isOtpPhoneStep && (
          <div className="space-y-4">
            <div className="grid grid-cols-12 gap-3">
              {/* Country selector */}
              <div className="col-span-4 space-y-1.5">
                <Label className="text-theme text-sm font-medium">Country</Label>
                <Select value={selectedCountry} onValueChange={setSelectedCountry}>
                  <SelectTrigger className="bg-card border-[var(--border)] text-theme text-sm">
                    <SelectValue>
                      {selectedCountryData ? (
                        <span className="flex items-center gap-1.5">
                          <span>{selectedCountryData.flag}</span>
                          <span className="text-muted text-xs">{selectedCountryData.code}</span>
                        </span>
                      ) : "Country"}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent
                    position="popper"
                    sideOffset={4}
                    className="z-[9999] max-h-60 bg-[var(--bg)] border border-[var(--border)] shadow-xl"
                  >
                    {countries.map((c) => (
                      <SelectItem key={c.id} value={c.id} className="text-theme focus:bg-[var(--primary)] focus:text-white cursor-pointer">
                        <span className="flex items-center gap-2">
                          <span>{c.flag}</span>
                          <span className="text-sm">{c.label}</span>
                          <span className="text-muted text-xs ml-1">{c.code}</span>
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Phone input */}
              <div className="col-span-8 space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label className="text-theme text-sm font-medium">Phone Number</Label>
                  {selectedCountryData && (
                    <span className="text-xs font-mono font-semibold text-[var(--primary)]">
                      {selectedCountryData.code}
                    </span>
                  )}
                </div>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted pointer-events-none" />
                  <Input
                    type="text"
                    inputMode="numeric"
                    placeholder={
                      selectedCountryData
                        ? `${selectedCountryData.phoneLength} digit local number`
                        : "Phone number"
                    }
                    value={phoneLocal}
                    onChange={(e) => setPhoneLocal(e.target.value)}
                    className="pl-9 bg-card border-[var(--border)] text-theme placeholder:text-muted focus:border-[var(--primary)] transition-colors"
                  />
                </div>
                {selectedCountryData && (
                  <p className="text-xs text-muted">
                    Local digits only · e.g. <span className="font-mono">{"3".padEnd(selectedCountryData.phoneLength, "X")}</span>
                  </p>
                )}
              </div>
            </div>

            <Button
              type="button"
              onClick={handleSendOtp}
              disabled={!phoneLocal.trim() || otpLoading}
              className="w-full font-heading font-semibold"
              style={{ background: "var(--primary)" }}
            >
              {otpLoading ? <><LoadingSpinner />Sending...</> : "Send OTP"}
            </Button>
          </div>
        )}

        {/* Step 2: Enter OTP */}
        {isOtpStep && (
          <>
            <OtpInput
              length={6}
              onChange={(val) => { setOtpValue(val); setOtpComplete(false); }}
              onComplete={(val) => {
                console.log("🔢 [Login] OTP fully entered");
                setOtpValue(val);
                setOtpComplete(true);
              }}
              error={otpError}
              disabled={otpLoading || loading.login}
            />

            <button
              type="button"
              onClick={handleVerifyOtp}
              disabled={!otpComplete || otpLoading || loading.login}
              className="w-full py-2.5 rounded-lg font-heading font-semibold text-sm text-white transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              style={{ background: "var(--secondary)" }}
            >
              {(otpLoading || loading.login)
                ? <><LoadingSpinner />{otpLoading ? "Verifying..." : "Signing in..."}</>
                : "Verify & Sign In"
              }
            </button>
          </>
        )}

        <button
          type="button"
          onClick={handleBackToForm}
          className="text-xs text-muted hover:text-theme transition-colors w-full text-center"
        >
          ← Back to login
        </button>
      </div>
    </FadeSlideIn>
  ) : null;

  const loginControls = loginFormControls.map((f) =>
    f.name === "password"
      ? {
          ...f,
          labelRight: (
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                window.location.href = "/auth/forgot-password";
              }}
              className="text-xs text-[var(--primary)] hover:underline cursor-pointer"
            >
              Forgot password?
            </button>
          ),
        }
      : f
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-3xl font-bold text-theme tracking-tight">
          Welcome Back
        </h1>
        <p className="mt-1.5 text-sm text-muted">
          Don't have an account?{" "}
          <Link to="/auth/signup" className="font-medium text-[var(--primary)] hover:underline">
            Create one
          </Link>
        </p>
      </div>

      <div className="min-h-[52px]">
        {authError.login && !otpRequired && (
          <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 animate-in fade-in slide-in-from-top-2 duration-200">
            <p className="text-red-500 text-sm text-center">{authError.login}</p>
          </div>
        )}
      </div>

      <CommonForm
        formControls={loginControls}
        schema={loginSchema}
        onSubmit={handleLoginSubmit}
        buttonText="Sign In"
        defaultValues={{ identifier: "", password: "" }}
        bottomSlot={otpSlot}
        isSubmitDisabled={showOtpSlot}
        isLoading={loading.login && !showOtpSlot}
        loadingText="Signing in..."
      />
    </div>
  );
}

function LoadingSpinner() {
  return (
    <svg className="animate-spin w-4 h-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
    </svg>
  );
}