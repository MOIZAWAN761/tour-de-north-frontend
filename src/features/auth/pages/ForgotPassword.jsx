// src/features/auth/pages/ForgotPassword.jsx
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { ArrowLeft } from "lucide-react";

import CommonForm from "@/components/common/Form";
import OtpInput from "../components/OtpInput";
import { FadeSlideIn } from "@/styles/animations/PageTransition";

import {
  forgotIdentifierControls,
  forgotPhoneControls,
  resetPasswordControls,
} from "../config/formConfig";
import {
  forgotIdentifierSchema,
  forgotPhoneSchema,
  resetPasswordSchema,
} from "../validations/login.validation";
import { resetPassword, clearAuthErrors } from "../store/auth.slice";
import { useFirebaseOtp } from "../hooks/useFirebaseOtp";

/* ============================================
   FORGOT PASSWORD PAGE
   - Uses CommonForm for each step
   - OTP injected via bottomSlot
   Steps:
     "identifier" → enter email or phone
     "phone"      → enter phone (if email was used)
     "otp"        → enter OTP (bottomSlot on phone form)
     "newPassword"→ enter new password
     "done"       → success screen
============================================ */
export default function ForgotPassword() {
  const dispatch = useDispatch();
  const { loading, error: authError } = useSelector((s) => s.auth);

  const [step, setStep] = useState("identifier");
  const [identifier, setIdentifier] = useState("");
  const [phoneForOtp, setPhoneForOtp] = useState("");
  const [otpValue, setOtpValue] = useState("");
  const [otpComplete, setOtpComplete] = useState(false);
  const [firebaseToken, setFirebaseTokenState] = useState(null);

  const {
    otpSent,
    loading: otpLoading,
    error: otpError,
    sendOtp,
    verifyOtp,
    resetOtp,
  } = useFirebaseOtp();

  /* ---------- Helpers ---------- */
  const isPhone = (val) => /^\+?\d{10,15}$/.test(val.replace(/\s/g, ""));

  const handleSendOtp = async (phone) => {
    const result = await sendOtp(phone.replace(/\s/g, ""));
    if (result.success) {
      setPhoneForOtp(phone);
      setStep("otp");
      toast.success("OTP sent!");
      return true;
    }
    toast.error(result.error || "Failed to send OTP");
    return false;
  };

  /* ---------- Step 1: Identifier submit ---------- */
  const handleIdentifierSubmit = async (values) => {
    setIdentifier(values.identifier);
    if (isPhone(values.identifier)) {
      await handleSendOtp(values.identifier);
    } else {
      setStep("phone");
    }
  };

  /* ---------- Step 2: Phone submit (email case) ---------- */
  const handlePhoneSubmit = async (values) => {
    await handleSendOtp(values.phone);
  };

  /* ---------- OTP verify ---------- */
  const handleVerifyOtp = async () => {
    if (!otpComplete) {
      toast.error("Please enter the complete 6-digit OTP");
      return;
    }
    const result = await verifyOtp(otpValue);
    if (!result.success) {
      toast.error(result.error || "OTP verification failed");
      return;
    }
    setFirebaseTokenState(result.idToken);
    setStep("newPassword");
  };

  /* ---------- Step 4: Reset password ---------- */
  const handleResetPassword = async (values) => {
    if (!firebaseToken) {
      toast.error("Session expired. Please start over.");
      setStep("identifier");
      return;
    }
    const result = await dispatch(
      resetPassword({
        identifier,
        newPassword: values.newPassword,
        firebaseIdToken: firebaseToken,
      }),
    );
    if (resetPassword.fulfilled.match(result)) {
      setStep("done");
      toast.success("Password reset successfully!");
    } else {
      toast.error(result.payload?.message || "Failed to reset password.");
    }
  };

  /* ---------- Back to start ---------- */
  const handleRestart = () => {
    resetOtp();
    setStep("identifier");
    setIdentifier("");
    setPhoneForOtp("");
    setOtpValue("");
    setOtpComplete(false);
    setFirebaseTokenState(null);
    dispatch(clearAuthErrors());
  };

  /* ============================================
     OTP SLOT — injected into phone step's CommonForm
  ============================================ */
  const otpSlot =
    otpSent && step === "otp" ? (
      <FadeSlideIn>
        <div className="border-t border-[var(--border)] pt-4 space-y-4">
          <p className="text-sm text-muted text-center">
            OTP sent to{" "}
            <span className="font-medium text-theme">{phoneForOtp}</span>
          </p>

          <OtpInput
            length={6}
            onChange={(val) => {
              setOtpValue(val);
              setOtpComplete(false);
            }}
            onComplete={(val) => {
              setOtpValue(val);
              setOtpComplete(true);
            }}
            error={otpError}
            disabled={otpLoading}
          />

          <button
            type="button"
            onClick={handleVerifyOtp}
            disabled={!otpComplete || otpLoading}
            className="w-full py-2.5 rounded-lg font-heading font-semibold text-sm text-white transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            style={{ background: "var(--secondary)" }}
          >
            {otpLoading ? (
              <>
                <LoadingSpinner />
                Verifying...
              </>
            ) : (
              "Verify OTP"
            )}
          </button>

          <button
            type="button"
            onClick={handleRestart}
            className="text-xs text-muted hover:text-theme transition-colors w-full text-center"
          >
            ← Start over
          </button>
        </div>
      </FadeSlideIn>
    ) : null;

  /* ============================================
     STEP METADATA
  ============================================ */
  const stepMeta = {
    identifier: {
      title: "Reset Password",
      subtitle: "Enter your registered email or phone.",
    },
    phone: {
      title: "Reset Password",
      subtitle: "Enter your registered phone to receive OTP.",
    },
    otp: { title: "Reset Password", subtitle: `OTP sent to ${phoneForOtp}` },
    newPassword: {
      title: "New Password",
      subtitle: "Phone verified. Create your new password.",
    },
    done: {
      title: "All Done! 🎉",
      subtitle: "Your password has been reset successfully.",
    },
  };
  const { title, subtitle } = stepMeta[step] || stepMeta.identifier;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <Link
          to="/auth/login"
          className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-theme transition-colors mb-4"
        >
          <ArrowLeft className="w-4 h-4" /> Back to login
        </Link>
        <h1 className="font-heading text-3xl font-bold text-theme tracking-tight">
          {title}
        </h1>
        <p className="mt-1.5 text-sm text-muted">{subtitle}</p>
      </div>

      {authError.resetPassword && (
        <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20">
          <p className="text-red-500 text-sm text-center">
            {authError.resetPassword}
          </p>
        </div>
      )}

      {/* ======== STEP: Identifier ======== */}
      {step === "identifier" && (
        <FadeSlideIn>
          <CommonForm
            formControls={forgotIdentifierControls}
            schema={forgotIdentifierSchema}
            onSubmit={handleIdentifierSubmit}
            buttonText="Continue"
            defaultValues={{ identifier: "" }}
            isLoading={otpLoading}
            loadingText="Sending OTP..."
          />
        </FadeSlideIn>
      )}

      {/* ======== STEP: Phone (email case) ======== */}
      {(step === "phone" || step === "otp") && (
        <FadeSlideIn>
          <CommonForm
            formControls={forgotPhoneControls}
            schema={forgotPhoneSchema}
            onSubmit={handlePhoneSubmit}
            buttonText="Send OTP"
            defaultValues={{ phone: "" }}
            isLoading={otpLoading && step === "phone"}
            loadingText="Sending OTP..."
            bottomSlot={otpSlot}
            isSubmitDisabled={step === "otp"} // hide send button once OTP sent
          />
        </FadeSlideIn>
      )}

      {/* ======== STEP: New Password ======== */}
      {step === "newPassword" && (
        <FadeSlideIn>
          <CommonForm
            formControls={resetPasswordControls}
            schema={resetPasswordSchema}
            onSubmit={handleResetPassword}
            buttonText="Reset Password"
            defaultValues={{ newPassword: "", confirmNewPassword: "" }}
            isLoading={loading.resetPassword}
            loadingText="Resetting..."
          />
        </FadeSlideIn>
      )}

      {/* ======== STEP: Done ======== */}
      {step === "done" && (
        <FadeSlideIn>
          <div className="text-center space-y-6 py-4">
            <div
              className="w-16 h-16 rounded-full flex items-center justify-center mx-auto"
              style={{
                background:
                  "color-mix(in srgb, var(--secondary) 15%, transparent)",
              }}
            >
              <svg
                className="w-8 h-8"
                style={{ color: "var(--secondary)" }}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2.5}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </div>
            <div>
              <p className="font-medium text-theme">Password Updated!</p>
              <p className="text-sm text-muted mt-1">
                You can now log in with your new password.
              </p>
            </div>
            <Link
              to="/auth/login"
              className="inline-flex items-center justify-center w-full py-2.5 px-4 rounded-lg font-heading font-semibold text-sm text-white"
              style={{ background: "var(--primary)" }}
            >
              Go to Login
            </Link>
          </div>
        </FadeSlideIn>
      )}
    </div>
  );
}

function LoadingSpinner() {
  return (
    <svg
      className="animate-spin w-4 h-4"
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
      />
    </svg>
  );
}
