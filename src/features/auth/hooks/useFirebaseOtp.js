//

// src/features/auth/hooks/useFirebaseOtp.js
import { useState, useRef, useCallback } from "react";
import { RecaptchaVerifier, signInWithPhoneNumber } from "firebase/auth";
import { auth } from "@/config/firebase";

/* ============================================
   useFirebaseOtp
   - sendOtp(e164Phone)  → Firebase phone auth
   - verifyOtp(code)     → returns idToken
   - Phone must be E.164 format: +923001234567
============================================ */
export function useFirebaseOtp() {
  const [otpSent, setOtpSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const confirmationResultRef = useRef(null);
  const recaptchaVerifierRef = useRef(null);

  /* ---------- Setup invisible reCAPTCHA ---------- */
  const setupRecaptcha = useCallback(() => {
    console.log("🔒 [Firebase] Setting up invisible reCAPTCHA...");

    // Clear existing verifier if present
    if (recaptchaVerifierRef.current) {
      console.log("♻️ [Firebase] Clearing old reCAPTCHA verifier");
      try {
        recaptchaVerifierRef.current.clear();
      } catch (err) {
        console.warn("⚠️ [Firebase] Error clearing verifier:", err.message);
      }
      recaptchaVerifierRef.current = null;
    }

    const container = document.getElementById("recaptcha-container");
    if (!container) {
      console.error("❌ [Firebase] #recaptcha-container div not found in DOM!");
      return;
    }

    // Clear any leftover Firebase reCAPTCHA DOM elements
    container.innerHTML = "";
    console.log("✅ [Firebase] Cleared reCAPTCHA container DOM");

    recaptchaVerifierRef.current = new RecaptchaVerifier(
      auth,
      "recaptcha-container",
      {
        size: "invisible",
        callback: () => {
          console.log("✅ [Firebase] reCAPTCHA solved silently");
        },
        "expired-callback": () => {
          console.warn("⚠️ [Firebase] reCAPTCHA expired");
          setError("reCAPTCHA expired. Please try again.");
        },
      }
    );

    console.log("✅ [Firebase] reCAPTCHA verifier created");
  }, []);

  /* ---------- Send OTP ---------- */
  const sendOtp = useCallback(
    async (e164Phone) => {
      setError(null);
      setLoading(true);

      console.log("📱 [Firebase] sendOtp called with:", e164Phone);

      // Validate E.164 format before calling Firebase
      const e164Regex = /^\+[1-9]\d{7,14}$/;
      if (!e164Regex.test(e164Phone)) {
        const msg = `Invalid phone format. Expected E.164 (e.g. +923001234567), got: "${e164Phone}"`;
        console.error("❌ [Firebase]", msg);
        setLoading(false);
        setError(msg);
        return { success: false, error: msg };
      }

      console.log("✅ [Firebase] E.164 format valid:", e164Phone);

      try {
        setupRecaptcha();
        const appVerifier = recaptchaVerifierRef.current;

        if (!appVerifier) {
          throw new Error("reCAPTCHA verifier not initialized. Is #recaptcha-container in the DOM?");
        }

        console.log("🔥 [Firebase] Calling signInWithPhoneNumber...");
        const confirmationResult = await signInWithPhoneNumber(auth, e164Phone, appVerifier);

        console.log("✅ [Firebase] OTP sent! confirmationResult received:", {
          verificationId: confirmationResult.verificationId ? "present" : "missing",
        });

        confirmationResultRef.current = confirmationResult;
        setOtpSent(true);
        setLoading(false);
        return { success: true };
      } catch (err) {
        setLoading(false);
        console.error("❌ [Firebase] signInWithPhoneNumber failed:", {
          code: err.code,
          message: err.message,
          fullError: err,
        });
        const message = getFirebaseErrorMessage(err.code) || err.message;
        setError(message);
        return { success: false, error: message };
      }
    },
    [setupRecaptcha]
  );

  /* ---------- Verify OTP ---------- */
  const verifyOtp = useCallback(async (otpCode) => {
    setError(null);
    setLoading(true);

    console.log("🔢 [Firebase] verifyOtp called with code:", otpCode);

    try {
      if (!confirmationResultRef.current) {
        throw new Error("No OTP session. Please send OTP first.");
      }

      console.log("🔥 [Firebase] Calling confirmationResult.confirm()...");
      const result = await confirmationResultRef.current.confirm(otpCode);

      console.log("✅ [Firebase] OTP confirmed! User:", result.user?.phoneNumber);
      console.log("🔑 [Firebase] Getting ID token...");

      const idToken = await result.user.getIdToken();

      console.log("✅ [Firebase] ID token received (first 20 chars):", idToken.substring(0, 20) + "...");

      setLoading(false);
      return { success: true, idToken };
    } catch (err) {
      setLoading(false);
      console.error("❌ [Firebase] OTP verification failed:", {
        code: err.code,
        message: err.message,
      });
      const message = getFirebaseErrorMessage(err.code) || err.message;
      setError(message);
      return { success: false, error: message };
    }
  }, []);

  /* ---------- Reset ---------- */
  const resetOtp = useCallback(() => {
    console.log("↩️ [Firebase] Resetting OTP state");
    setOtpSent(false);
    setLoading(false);
    setError(null);
    confirmationResultRef.current = null;
    if (recaptchaVerifierRef.current) {
      recaptchaVerifierRef.current.clear();
      recaptchaVerifierRef.current = null;
    }
  }, []);

  return { otpSent, loading, error, sendOtp, verifyOtp, resetOtp };
}

/* ============================================
   FIREBASE ERROR MESSAGES
============================================ */
function getFirebaseErrorMessage(code) {
  const messages = {
    "auth/invalid-phone-number":       "Invalid phone number. Use format: +923001234567",
    "auth/too-many-requests":          "Too many attempts. Please wait before retrying.",
    "auth/invalid-verification-code":  "Incorrect OTP code. Please try again.",
    "auth/code-expired":               "OTP code has expired. Please request a new one.",
    "auth/quota-exceeded":             "SMS quota exceeded. Please try again later.",
    "auth/captcha-check-failed":       "Security check failed. Please refresh and try again.",
    "auth/network-request-failed":     "Network error. Check your connection.",
    "auth/missing-phone-number":       "Phone number is missing.",
    "auth/invalid-app-credential":     "reCAPTCHA error. Please refresh the page.",
    "auth/app-not-authorized":         "This app is not authorized. Check Firebase console domain settings.",
    "auth/operation-not-allowed":      "Phone auth not enabled. Enable it in Firebase console → Authentication → Sign-in methods.",
  };
  if (code && messages[code]) {
    console.log(`📖 [Firebase] Mapped error code "${code}" →`, messages[code]);
  }
  return messages[code] || null;
}