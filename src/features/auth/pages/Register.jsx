// src/features/auth/pages/Register.jsx
import { useState, useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { toast } from "sonner";

import CommonForm from "@/components/common/Form";
import OtpInput from "../components/OtpInput";
import { FadeSlideIn } from "@/styles/animations/PageTransition";

import { signupFormControls } from "../config/formConfig";
import { signupSchema } from "../validations/signup.validation";
import {
  signupUser,
  setSignupStep,
  setFirebaseIdToken,
} from "../store/auth.slice";
import { setFirebaseToken } from "@/utils/token";
import { useFirebaseOtp } from "../hooks/useFirebaseOtp";
import { useDeviceId } from "../hooks/useDeviceId";
import { countries } from "../config/countries.constants";

/* ============================================
   REGISTER PAGE
   Phone flow:
   - User selects country (e.g. pk → +92)
   - User types LOCAL digits only (e.g. 3001234567)
   - On submit we build E.164: countryCode + localDigits
     e.g. "+92" + "3001234567" = "+923001234567"
   - This E.164 number goes to Firebase AND backend
============================================ */
export default function Register() {
  const dispatch = useDispatch();
  const deviceId = useDeviceId();
  const { loading, error: authError, signupStep } = useSelector((s) => s.auth);

  const [otpValue, setOtpValue] = useState("");
  const [otpComplete, setOtpComplete] = useState(false);
  const [pendingValues, setPendingValues] = useState(null);

  const {
    otpSent,
    loading: otpLoading,
    error: otpError,
    sendOtp,
    verifyOtp,
    resetOtp,
  } = useFirebaseOtp();

  /* ---------- Build E.164 from country + local digits ---------- */
  const buildE164 = (countryId, localPhone) => {
    const country = countries.find((c) => c.id === countryId);
    if (!country) return null;
    // Strip everything except digits from user input
    const digits = localPhone.replace(/\D/g, "");
    return `${country.code}${digits}`; // e.g. "+92" + "3001234567"
  };

  /* ---------- Step 1: Form submit → send OTP ---------- */
  const handleFormSubmit = async (values) => {
    console.log("📋 [Register] Form submitted with values:", {
      name: values.name,
      email: values.email,
      country: values.country,
      phone_local: values.phone,
      cnic: values.cnic,
      // Don't log password
    });

    const e164Phone = buildE164(values.country, values.phone);

    if (!e164Phone) {
      console.error(
        "❌ [Register] Could not build E.164 — country not found:",
        values.country,
      );
      toast.error("Invalid country selected");
      return;
    }

    console.log("📱 [Register] E.164 phone built:", e164Phone);
    console.log("🔥 [Register] Sending to Firebase...");

    // Store form values with E.164 phone for later signup API call
    setPendingValues({ ...values, phone: e164Phone });

    const result = await sendOtp(e164Phone);

    if (result.success) {
      console.log("✅ [Register] Firebase OTP sent successfully");
      dispatch(setSignupStep("otp"));
      toast.success("OTP sent to your phone!");
    } else {
      console.error("❌ [Register] Firebase OTP failed:", result.error);
      toast.error(result.error || "Failed to send OTP. Please try again.");
    }
  };

  /* ---------- Step 2: Verify OTP → signup API ---------- */
  const handleVerifyAndSignup = useCallback(async () => {
    if (!otpComplete) {
      toast.error("Please enter the complete 6-digit OTP");
      return;
    }

    console.log("🔢 [Register] Verifying OTP with Firebase...", { otpValue });

    const verifyResult = await verifyOtp(otpValue);

    if (!verifyResult.success) {
      console.error(
        "❌ [Register] OTP verification failed:",
        verifyResult.error,
      );
      toast.error(verifyResult.error || "OTP verification failed");
      return;
    }

    console.log("✅ [Register] OTP verified. Firebase idToken received.");
    console.log("🚀 [Register] Calling signup API with payload:", {
      name: pendingValues.name,
      email: pendingValues.email,
      phone: pendingValues.phone,
      cnic: pendingValues.cnic,
      deviceId,
    });

    const { idToken } = verifyResult;
    setFirebaseToken(idToken);
    dispatch(setFirebaseIdToken(idToken));

    const result = await dispatch(
      signupUser({
        name: pendingValues.name,
        email: pendingValues.email,
        phone: pendingValues.phone, // E.164 format
        cnic: pendingValues.cnic,
        password: pendingValues.password,
        firebaseIdToken: idToken,
        deviceId,
      }),
    );

    if (signupUser.fulfilled.match(result)) {
      console.log("✅ [Register] Signup API success:", result.payload);
      toast.success("Account created! Welcome to TourDe North 🎉");
    } else {
      console.error("❌ [Register] Signup API failed:", result.payload);
      toast.error(
        result.payload?.message || "Signup failed. Please try again.",
      );
    }
  }, [otpComplete, otpValue, pendingValues, deviceId, dispatch, verifyOtp]);

  /* ---------- Back to form ---------- */
  const handleBackToForm = () => {
    console.log("↩️ [Register] Back to form — resetting OTP");
    resetOtp();
    setOtpValue("");
    setOtpComplete(false);
    setPendingValues(null);
    dispatch(setSignupStep("form"));
  };

  const isOtpStep = signupStep === "otp" && otpSent;

  /* ============================================
     OTP SLOT — injected into CommonForm bottomSlot
  ============================================ */
  const otpSlot = isOtpStep ? (
    <FadeSlideIn>
      <div className="border-t border-[var(--border)] pt-4 space-y-4">
        <div className="flex items-center justify-between">
          <p className="text-sm font-medium text-theme">Phone Verification</p>
          <button
            type="button"
            onClick={handleBackToForm}
            className="text-xs text-muted hover:text-theme transition-colors"
          >
            ← Change phone
          </button>
        </div>

        {pendingValues?.phone && (
          <p className="text-xs text-muted text-center">
            OTP sent to{" "}
            <span className="font-mono font-semibold text-theme">
              {pendingValues.phone}
            </span>
          </p>
        )}

        <OtpInput
          length={6}
          onChange={(val) => {
            setOtpValue(val);
            setOtpComplete(false);
          }}
          onComplete={(val) => {
            console.log("🔢 [Register] OTP fully entered:", val);
            setOtpValue(val);
            setOtpComplete(true);
          }}
          error={otpError}
          disabled={otpLoading || loading.signup}
        />

        <button
          type="button"
          onClick={handleVerifyAndSignup}
          disabled={!otpComplete || otpLoading || loading.signup}
          className="w-full py-2.5 rounded-lg font-heading font-semibold text-sm text-white transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          style={{ background: "var(--secondary)" }}
        >
          {otpLoading || loading.signup ? (
            <>
              <LoadingSpinner />
              {otpLoading ? "Verifying..." : "Creating Account..."}
            </>
          ) : (
            "Verify & Create Account"
          )}
        </button>
      </div>
    </FadeSlideIn>
  ) : null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-3xl font-bold text-theme tracking-tight">
          Create Account
        </h1>
        <p className="mt-1.5 text-sm text-muted">
          Already have an account?{" "}
          <Link
            to="/auth/login"
            className="font-medium text-[var(--primary)] hover:underline"
          >
            Sign in
          </Link>
        </p>
      </div>

      {/* Always reserve space for error banner to prevent layout shift */}
      <div className="min-h-[52px]">
        {authError.signup && (
          <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 animate-in fade-in slide-in-from-top-2 duration-200">
            <p className="text-red-500 text-sm text-center">
              {authError.signup}
            </p>
          </div>
        )}
      </div>

      <CommonForm
        formControls={signupFormControls}
        schema={signupSchema}
        onSubmit={handleFormSubmit}
        buttonText="Sign up"
        defaultValues={{
          name: "",
          email: "",
          country: "pk",
          phone: "", // ← empty, user types local digits only
          cnic: "",
          password: "",
          confirmPassword: "",
        }}
        enablePhoneCountrySync={true} // shows country code as label hint
        bottomSlot={otpSlot}
        isSubmitDisabled={isOtpStep}
        isLoading={otpLoading && !isOtpStep}
        loadingText="Sending OTP..."
      />

      <p className="text-xs text-muted text-center leading-relaxed">
        By creating an account, you agree to our{" "}
        <a href="#" className="text-[var(--primary)] hover:underline">
          Terms of Service
        </a>{" "}
        and{" "}
        <a href="#" className="text-[var(--primary)] hover:underline">
          Privacy Policy
        </a>
        .
      </p>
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
// // src/features/auth/pages/Register.jsx
// import { useState, useCallback } from "react";
// import { useDispatch, useSelector } from "react-redux";
// import { Link } from "react-router-dom";
// import { toast } from "sonner";

// import CommonForm from "@/components/common/Form";
// import OtpInput from "../components/OtpInput";
// import { FadeSlideIn } from "@/styles/animations/PageTransition";

// import { signupFormControls } from "../config/formConfig";
// import { signupSchema } from "../validations/signup.validation";
// import {
//   signupUser,
//   setSignupStep,
//   setFirebaseIdToken,
// } from "../store/auth.slice";
// import { setFirebaseToken } from "@/utils/token";
// import { useFirebaseOtp } from "../hooks/useFirebaseOtp";
// import { useDeviceId } from "../hooks/useDeviceId";
// import { countries } from "../config/countries.constants";

// /* ============================================
//    REGISTER PAGE
//    Phone flow:
//    - User selects country (e.g. pk → +92)
//    - User types LOCAL digits only (e.g. 3001234567)
//    - On submit we build E.164: countryCode + localDigits
//      e.g. "+92" + "3001234567" = "+923001234567"
//    - This E.164 number goes to Firebase AND backend
// ============================================ */
// export default function Register() {
//   const dispatch = useDispatch();
//   const deviceId = useDeviceId();
//   const { loading, error: authError, signupStep } = useSelector((s) => s.auth);

//   const [otpValue, setOtpValue] = useState("");
//   const [otpComplete, setOtpComplete] = useState(false);
//   const [pendingValues, setPendingValues] = useState(null);

//   const {
//     otpSent,
//     loading: otpLoading,
//     error: otpError,
//     sendOtp,
//     verifyOtp,
//     resetOtp,
//   } = useFirebaseOtp();

//   /* ---------- Build E.164 from country + local digits ---------- */
//   const buildE164 = (countryId, localPhone) => {
//     const country = countries.find((c) => c.id === countryId);
//     if (!country) return null;
//     // Strip everything except digits from user input
//     const digits = localPhone.replace(/\D/g, "");
//     return `${country.code}${digits}`; // e.g. "+92" + "3001234567"
//   };

//   /* ---------- Step 1: Form submit → send OTP ---------- */
//   const handleFormSubmit = async (values) => {
//     console.log("📋 [Register] Form submitted with values:", {
//       name: values.name,
//       email: values.email,
//       country: values.country,
//       phone_local: values.phone,
//       cnic: values.cnic,
//       // Don't log password
//     });

//     const e164Phone = buildE164(values.country, values.phone);

//     if (!e164Phone) {
//       console.error(
//         "❌ [Register] Could not build E.164 — country not found:",
//         values.country,
//       );
//       toast.error("Invalid country selected");
//       return;
//     }

//     console.log("📱 [Register] E.164 phone built:", e164Phone);
//     console.log("🔥 [Register] Sending to Firebase...");

//     // Store form values with E.164 phone for later signup API call
//     setPendingValues({ ...values, phone: e164Phone });

//     const result = await sendOtp(e164Phone);

//     if (result.success) {
//       console.log("✅ [Register] Firebase OTP sent successfully");
//       dispatch(setSignupStep("otp"));
//       toast.success("OTP sent to your phone!");
//     } else {
//       console.error("❌ [Register] Firebase OTP failed:", result.error);
//       toast.error(result.error || "Failed to send OTP. Please try again.");
//     }
//   };

//   /* ---------- Step 2: Verify OTP → signup API ---------- */
//   const handleVerifyAndSignup = useCallback(async () => {
//     if (!otpComplete) {
//       toast.error("Please enter the complete 6-digit OTP");
//       return;
//     }

//     console.log("🔢 [Register] Verifying OTP with Firebase...", { otpValue });

//     const verifyResult = await verifyOtp(otpValue);

//     if (!verifyResult.success) {
//       console.error(
//         "❌ [Register] OTP verification failed:",
//         verifyResult.error,
//       );
//       toast.error(verifyResult.error || "OTP verification failed");
//       return;
//     }

//     console.log("✅ [Register] OTP verified. Firebase idToken received.");
//     console.log("🚀 [Register] Calling signup API with payload:", {
//       name: pendingValues.name,
//       email: pendingValues.email,
//       phone: pendingValues.phone,
//       cnic: pendingValues.cnic,
//       deviceId,
//     });

//     const { idToken } = verifyResult;
//     setFirebaseToken(idToken);
//     dispatch(setFirebaseIdToken(idToken));

//     const result = await dispatch(
//       signupUser({
//         name: pendingValues.name,
//         email: pendingValues.email,
//         phone: pendingValues.phone, // E.164 format
//         cnic: pendingValues.cnic,
//         password: pendingValues.password,
//         firebaseIdToken: idToken,
//         deviceId,
//       }),
//     );

//     if (signupUser.fulfilled.match(result)) {
//       console.log("✅ [Register] Signup API success:", result.payload);
//       toast.success("Account created! Welcome to TourDe North 🎉");
//     } else {
//       console.error("❌ [Register] Signup API failed:", result.payload);
//       toast.error(
//         result.payload?.message || "Signup failed. Please try again.",
//       );
//     }
//   }, [otpComplete, otpValue, pendingValues, deviceId, dispatch, verifyOtp]);

//   /* ---------- Back to form ---------- */
//   const handleBackToForm = () => {
//     console.log("↩️ [Register] Back to form — resetting OTP");
//     resetOtp();
//     setOtpValue("");
//     setOtpComplete(false);
//     setPendingValues(null);
//     dispatch(setSignupStep("form"));
//   };

//   const isOtpStep = signupStep === "otp" && otpSent;

//   /* ============================================
//      OTP SLOT — injected into CommonForm bottomSlot
//   ============================================ */
//   const otpSlot = isOtpStep ? (
//     <FadeSlideIn>
//       <div className="border-t border-[var(--border)] pt-4 space-y-4">
//         <div className="flex items-center justify-between">
//           <p className="text-sm font-medium text-theme">Phone Verification</p>
//           <button
//             type="button"
//             onClick={handleBackToForm}
//             className="text-xs text-muted hover:text-theme transition-colors"
//           >
//             ← Change phone
//           </button>
//         </div>

//         {pendingValues?.phone && (
//           <p className="text-xs text-muted text-center">
//             OTP sent to{" "}
//             <span className="font-mono font-semibold text-theme">
//               {pendingValues.phone}
//             </span>
//           </p>
//         )}

//         <OtpInput
//           length={6}
//           onChange={(val) => {
//             setOtpValue(val);
//             setOtpComplete(false);
//           }}
//           onComplete={(val) => {
//             console.log("🔢 [Register] OTP fully entered:", val);
//             setOtpValue(val);
//             setOtpComplete(true);
//           }}
//           error={otpError}
//           disabled={otpLoading || loading.signup}
//         />

//         <button
//           type="button"
//           onClick={handleVerifyAndSignup}
//           disabled={!otpComplete || otpLoading || loading.signup}
//           className="w-full py-2.5 rounded-lg font-heading font-semibold text-sm text-white transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
//           style={{ background: "var(--secondary)" }}
//         >
//           {otpLoading || loading.signup ? (
//             <>
//               <LoadingSpinner />
//               {otpLoading ? "Verifying..." : "Creating Account..."}
//             </>
//           ) : (
//             "Verify & Create Account"
//           )}
//         </button>
//       </div>
//     </FadeSlideIn>
//   ) : null;

//   return (
//     <div className="space-y-6">
//       <div>
//         <h1 className="font-heading text-3xl font-bold text-theme tracking-tight">
//           Create Account
//         </h1>
//         <p className="mt-1.5 text-sm text-muted">
//           Already have an account?{" "}
//           <Link
//             to="/auth/login"
//             className="font-medium text-(--primary) hover:underline"
//           >
//             Sign in
//           </Link>
//         </p>
//       </div>

//       {authError.signup && (
//         <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20">
//           <p className="text-red-500 text-sm text-center">{authError.signup}</p>
//         </div>
//       )}

//       <CommonForm
//         formControls={signupFormControls}
//         schema={signupSchema}
//         onSubmit={handleFormSubmit}
//         buttonText="Sign up"
//         defaultValues={{
//           name: "",
//           email: "",
//           country: "pk",
//           phone: "", // ← empty, user types local digits only
//           cnic: "",
//           password: "",
//           confirmPassword: "",
//         }}
//         enablePhoneCountrySync={true} // shows country code as label hint
//         bottomSlot={otpSlot}
//         isSubmitDisabled={isOtpStep}
//         isLoading={otpLoading && !isOtpStep}
//         loadingText="Sending OTP..."
//       />

//       <p className="text-xs text-muted text-center leading-relaxed">
//         By creating an account, you agree to our{" "}
//         <a href="#" className="text-[var(--primary)] hover:underline">
//           Terms of Service
//         </a>{" "}
//         and{" "}
//         <a href="#" className="text-[var(--primary)] hover:underline">
//           Privacy Policy
//         </a>
//         .
//       </p>
//     </div>
//   );
// }

// function LoadingSpinner() {
//   return (
//     <svg
//       className="animate-spin w-4 h-4"
//       xmlns="http://www.w3.org/2000/svg"
//       fill="none"
//       viewBox="0 0 24 24"
//     >
//       <circle
//         className="opacity-25"
//         cx="12"
//         cy="12"
//         r="10"
//         stroke="currentColor"
//         strokeWidth="4"
//       />
//       <path
//         className="opacity-75"
//         fill="currentColor"
//         d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
//       />
//     </svg>
//   );
// }

// // // src/features/auth/pages/Register.jsx
// // import { useState, useCallback } from "react";
// // import { useDispatch, useSelector } from "react-redux";
// // import { Link } from "react-router-dom";
// // import { useForm, Controller } from "react-hook-form";
// // import { zodResolver } from "@hookform/resolvers/zod";
// // import { toast } from "sonner";
// // import {
// //   Eye,
// //   EyeOff,
// //   Phone,
// //   User,
// //   Mail,
// //   CreditCard,
// //   Lock,
// //   ChevronDown,
// // } from "lucide-react";

// // import { signupSchema } from "../validations/signup.validation";
// // import { countries } from "../config/countries.constants";
// // import {
// //   signupUser,
// //   setSignupStep,
// //   setFirebaseIdToken,
// // } from "../store/auth.slice";
// // import { setFirebaseToken } from "@/utils/token";
// // import { useFirebaseOtp } from "../hooks/useFirebaseOtp";
// // import { useDeviceId } from "../hooks/useDeviceId";
// // import OtpInput from "../components/OtpInput";
// // import {
// //   FadeSlideIn,
// //   StaggerContainer,
// //   StaggerItem,
// // } from "@/styles/animations/PageTransition";

// // import { Input } from "@/components/ui/input";
// // import { Label } from "@/components/ui/label";
// // import { Button } from "@/components/ui/button";
// // import {
// //   Select,
// //   SelectContent,
// //   SelectItem,
// //   SelectTrigger,
// //   SelectValue,
// // } from "@/components/ui/select";

// // /* ============================================
// //    REGISTER PAGE
// //    Steps:
// //    1. "form"  → Fill and validate all fields
// //    2. "otp"   → OTP boxes appear above submit
// //    3. "done"  → Signup API called & completed
// // ============================================ */
// // export default function Register() {
// //   const dispatch = useDispatch();
// //   const deviceId = useDeviceId();
// //   const { loading, error: authError, signupStep } = useSelector((s) => s.auth);

// //   const [showPassword, setShowPassword] = useState(false);
// //   const [showConfirm, setShowConfirm] = useState(false);
// //   const [otpValue, setOtpValue] = useState("");
// //   const [otpComplete, setOtpComplete] = useState(false);

// //   const {
// //     otpSent,
// //     loading: otpLoading,
// //     error: otpError,
// //     sendOtp,
// //     verifyOtp,
// //     resetOtp,
// //   } = useFirebaseOtp();

// //   const {
// //     register,
// //     handleSubmit,
// //     control,
// //     watch,
// //     setValue,
// //     formState: { errors, isValid },
// //   } = useForm({
// //     resolver: zodResolver(signupSchema),
// //     mode: "onChange",
// //     defaultValues: {
// //       name: "",
// //       email: "",
// //       country: "pk",
// //       phone: "+92 ",
// //       cnic: "",
// //       password: "",
// //       confirmPassword: "",
// //     },
// //   });

// //   const selectedCountry = watch("country");
// //   const phoneValue = watch("phone");

// //   // Auto-update phone prefix when country changes
// //   const handleCountryChange = useCallback(
// //     (countryId) => {
// //       const country = countries.find((c) => c.id === countryId);
// //       if (!country) return;
// //       setValue("country", countryId, { shouldValidate: true });

// //       // Only update prefix if phone is empty or has a different prefix
// //       const currentPhone = phoneValue || "";
// //       const hasOtherCode = countries.some(
// //         (c) => c.id !== countryId && currentPhone.startsWith(c.code),
// //       );
// //       if (
// //         !currentPhone ||
// //         hasOtherCode ||
// //         !currentPhone.startsWith(country.code)
// //       ) {
// //         setValue("phone", `${country.code} `, {
// //           shouldValidate: false,
// //           shouldDirty: true,
// //         });
// //       }
// //     },
// //     [phoneValue, setValue],
// //   );

// //   /* ---------- STEP 1: Submit form → send OTP ---------- */
// //   const handleFormSubmit = async (values) => {
// //     if (signupStep === "otp" && otpSent) {
// //       // Already in OTP step — shouldn't reach here
// //       return;
// //     }

// //     // Clean phone: strip spaces but keep country code
// //     const cleanPhone = values.phone.replace(/\s/g, "");

// //     const result = await sendOtp(cleanPhone);

// //     if (result.success) {
// //       dispatch(setSignupStep("otp"));
// //       toast.success("OTP sent to your phone number!");
// //     } else {
// //       toast.error(result.error || "Failed to send OTP");
// //     }
// //   };

// //   /* ---------- STEP 2: Verify OTP → call signup API ---------- */
// //   const handleVerifyAndSignup = async () => {
// //     if (!otpComplete || otpValue.length !== 6) {
// //       toast.error("Please enter the complete 6-digit OTP");
// //       return;
// //     }

// //     // Verify OTP with Firebase
// //     const verifyResult = await verifyOtp(otpValue);
// //     if (!verifyResult.success) {
// //       toast.error(verifyResult.error || "OTP verification failed");
// //       return;
// //     }

// //     const { idToken } = verifyResult;

// //     // Store firebase token temporarily
// //     setFirebaseToken(idToken);
// //     dispatch(setFirebaseIdToken(idToken));

// //     // Get current form values
// //     const values = watch();
// //     const cleanPhone = values.phone.replace(/\s/g, "");

// //     // Call signup API
// //     const result = await dispatch(
// //       signupUser({
// //         name: values.name,
// //         email: values.email,
// //         phone: cleanPhone,
// //         cnic: values.cnic,
// //         password: values.password,
// //         firebaseIdToken: idToken,
// //         deviceId,
// //       }),
// //     );

// //     if (signupUser.fulfilled.match(result)) {
// //       toast.success("Account created successfully! Welcome to TourDe North 🎉");
// //     } else {
// //       const errMsg =
// //         result.payload?.message || "Signup failed. Please try again.";
// //       toast.error(errMsg);
// //     }
// //   };

// //   /* ---------- Go back to form from OTP step ---------- */
// //   const handleBackToForm = () => {
// //     resetOtp();
// //     setOtpValue("");
// //     setOtpComplete(false);
// //     dispatch(setSignupStep("form"));
// //   };

// //   const isOtpStep = signupStep === "otp" && otpSent;
// //   const selectedCountryData = countries.find((c) => c.id === selectedCountry);

// //   return (
// //     <div className="space-y-7">
// //       {/* Header */}
// //       <StaggerContainer>
// //         <StaggerItem>
// //           <div>
// //             <h1 className="font-heading text-3xl font-bold text-theme tracking-tight">
// //               Create Account
// //             </h1>
// //             <p className="mt-1.5 text-sm text-muted">
// //               Already have an account?{" "}
// //               <Link
// //                 to="/auth/login"
// //                 className="font-medium text-[var(--primary)] hover:underline"
// //               >
// //                 Sign in
// //               </Link>
// //             </p>
// //           </div>
// //         </StaggerItem>
// //       </StaggerContainer>

// //       <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
// //         <StaggerContainer staggerDelay={0.05}>
// //           {/* Full Name */}
// //           <StaggerItem>
// //             <div className="space-y-1.5">
// //               <Label htmlFor="name" className="text-theme text-sm font-medium">
// //                 Full Name
// //               </Label>
// //               <div className="relative">
// //                 <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted pointer-events-none" />
// //                 <Input
// //                   id="name"
// //                   type="text"
// //                   placeholder="Enter your full name"
// //                   className="pl-9 bg-card border-[var(--border)] text-theme placeholder:text-muted focus:border-[var(--primary)] transition-colors"
// //                   {...register("name")}
// //                 />
// //               </div>
// //               {errors.name && (
// //                 <p className="text-red-500 text-xs mt-1">
// //                   {errors.name.message}
// //                 </p>
// //               )}
// //             </div>
// //           </StaggerItem>

// //           {/* Email */}
// //           <StaggerItem>
// //             <div className="space-y-1.5">
// //               <Label htmlFor="email" className="text-theme text-sm font-medium">
// //                 Email Address
// //               </Label>
// //               <div className="relative">
// //                 <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted pointer-events-none" />
// //                 <Input
// //                   id="email"
// //                   type="email"
// //                   placeholder="Enter your email"
// //                   className="pl-9 bg-card border-[var(--border)] text-theme placeholder:text-muted focus:border-[var(--primary)] transition-colors"
// //                   {...register("email")}
// //                 />
// //               </div>
// //               {errors.email && (
// //                 <p className="text-red-500 text-xs mt-1">
// //                   {errors.email.message}
// //                 </p>
// //               )}
// //             </div>
// //           </StaggerItem>

// //           {/* Country + Phone row */}
// //           <StaggerItem>
// //             <div className="grid grid-cols-12 gap-3">
// //               {/* Country */}
// //               <div className="col-span-4 space-y-1.5">
// //                 <Label className="text-theme text-sm font-medium">
// //                   Country
// //                 </Label>
// //                 <Controller
// //                   control={control}
// //                   name="country"
// //                   render={({ field }) => (
// //                     <Select
// //                       value={field.value}
// //                       onValueChange={(val) => {
// //                         field.onChange(val);
// //                         handleCountryChange(val);
// //                       }}
// //                     >
// //                       <SelectTrigger className="bg-card border-[var(--border)] text-theme w-full text-sm">
// //                         <SelectValue>
// //                           {selectedCountryData ? (
// //                             <span className="flex items-center gap-1.5">
// //                               <span>{selectedCountryData.flag}</span>
// //                               <span className="text-muted text-xs">
// //                                 {selectedCountryData.code}
// //                               </span>
// //                             </span>
// //                           ) : (
// //                             "Country"
// //                           )}
// //                         </SelectValue>
// //                       </SelectTrigger>
// //                       <SelectContent className="max-h-60">
// //                         {countries.map((c) => (
// //                           <SelectItem key={c.id} value={c.id}>
// //                             <span className="flex items-center gap-2">
// //                               <span>{c.flag}</span>
// //                               <span className="text-xs">{c.label}</span>
// //                               <span className="text-muted text-xs ml-auto">
// //                                 {c.code}
// //                               </span>
// //                             </span>
// //                           </SelectItem>
// //                         ))}
// //                       </SelectContent>
// //                     </Select>
// //                   )}
// //                 />
// //                 {errors.country && (
// //                   <p className="text-red-500 text-xs">
// //                     {errors.country.message}
// //                   </p>
// //                 )}
// //               </div>

// //               {/* Phone */}
// //               <div className="col-span-8 space-y-1.5">
// //                 <Label
// //                   htmlFor="phone"
// //                   className="text-theme text-sm font-medium"
// //                 >
// //                   Phone Number
// //                 </Label>
// //                 <div className="relative">
// //                   <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted pointer-events-none" />
// //                   <Input
// //                     id="phone"
// //                     type="text"
// //                     placeholder={`${selectedCountryData?.code || ""} XXXXXXXXXX`}
// //                     className="pl-9 bg-card border-[var(--border)] text-theme placeholder:text-muted focus:border-[var(--primary)] transition-colors"
// //                     {...register("phone")}
// //                   />
// //                 </div>
// //                 {errors.phone && (
// //                   <p className="text-red-500 text-xs mt-1">
// //                     {errors.phone.message}
// //                   </p>
// //                 )}
// //               </div>
// //             </div>
// //           </StaggerItem>

// //           {/* CNIC */}
// //           <StaggerItem>
// //             <div className="space-y-1.5">
// //               <Label htmlFor="cnic" className="text-theme text-sm font-medium">
// //                 CNIC
// //               </Label>
// //               <div className="relative">
// //                 <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted pointer-events-none" />
// //                 <Input
// //                   id="cnic"
// //                   type="text"
// //                   placeholder="13503-1214450-7"
// //                   className="pl-9 bg-card border-[var(--border)] text-theme placeholder:text-muted focus:border-[var(--primary)] transition-colors"
// //                   {...register("cnic")}
// //                 />
// //               </div>
// //               {errors.cnic && (
// //                 <p className="text-red-500 text-xs mt-1">
// //                   {errors.cnic.message}
// //                 </p>
// //               )}
// //             </div>
// //           </StaggerItem>

// //           {/* Password */}
// //           <StaggerItem>
// //             <div className="space-y-1.5">
// //               <Label
// //                 htmlFor="password"
// //                 className="text-theme text-sm font-medium"
// //               >
// //                 Password
// //               </Label>
// //               <div className="relative">
// //                 <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted pointer-events-none" />
// //                 <Input
// //                   id="password"
// //                   type={showPassword ? "text" : "password"}
// //                   placeholder="Create a strong password"
// //                   className="pl-9 pr-10 bg-card border-[var(--border)] text-theme placeholder:text-muted focus:border-[var(--primary)] transition-colors"
// //                   {...register("password")}
// //                 />
// //                 <button
// //                   type="button"
// //                   onClick={() => setShowPassword((p) => !p)}
// //                   className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-theme transition-colors"
// //                 >
// //                   {showPassword ? (
// //                     <EyeOff className="w-4 h-4" />
// //                   ) : (
// //                     <Eye className="w-4 h-4" />
// //                   )}
// //                 </button>
// //               </div>
// //               {errors.password && (
// //                 <p className="text-red-500 text-xs mt-1">
// //                   {errors.password.message}
// //                 </p>
// //               )}
// //             </div>
// //           </StaggerItem>

// //           {/* Confirm Password */}
// //           <StaggerItem>
// //             <div className="space-y-1.5">
// //               <Label
// //                 htmlFor="confirmPassword"
// //                 className="text-theme text-sm font-medium"
// //               >
// //                 Confirm Password
// //               </Label>
// //               <div className="relative">
// //                 <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted pointer-events-none" />
// //                 <Input
// //                   id="confirmPassword"
// //                   type={showConfirm ? "text" : "password"}
// //                   placeholder="Confirm your password"
// //                   className="pl-9 pr-10 bg-card border-[var(--border)] text-theme placeholder:text-muted focus:border-[var(--primary)] transition-colors"
// //                   {...register("confirmPassword")}
// //                 />
// //                 <button
// //                   type="button"
// //                   onClick={() => setShowConfirm((p) => !p)}
// //                   className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-theme transition-colors"
// //                 >
// //                   {showConfirm ? (
// //                     <EyeOff className="w-4 h-4" />
// //                   ) : (
// //                     <Eye className="w-4 h-4" />
// //                   )}
// //                 </button>
// //               </div>
// //               {errors.confirmPassword && (
// //                 <p className="text-red-500 text-xs mt-1">
// //                   {errors.confirmPassword.message}
// //                 </p>
// //               )}
// //             </div>
// //           </StaggerItem>

// //           {/* OTP Section — shown only after form submit */}
// //           {isOtpStep && (
// //             <StaggerItem>
// //               <FadeSlideIn>
// //                 <div className="pt-2 pb-1 border-t border-[var(--border)] space-y-4">
// //                   <div className="flex items-center justify-between">
// //                     <p className="text-sm font-medium text-theme">
// //                       Phone Verification
// //                     </p>
// //                     <button
// //                       type="button"
// //                       onClick={handleBackToForm}
// //                       className="text-xs text-muted hover:text-theme transition-colors"
// //                     >
// //                       Change phone?
// //                     </button>
// //                   </div>

// //                   <OtpInput
// //                     length={6}
// //                     onChange={(val) => {
// //                       setOtpValue(val);
// //                       setOtpComplete(false);
// //                     }}
// //                     onComplete={(val) => {
// //                       setOtpValue(val);
// //                       setOtpComplete(true);
// //                     }}
// //                     error={otpError}
// //                     disabled={otpLoading || loading.signup}
// //                   />
// //                 </div>
// //               </FadeSlideIn>
// //             </StaggerItem>
// //           )}

// //           {/* Auth error */}
// //           {authError.signup && (
// //             <StaggerItem>
// //               <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20">
// //                 <p className="text-red-500 text-sm text-center">
// //                   {authError.signup}
// //                 </p>
// //               </div>
// //             </StaggerItem>
// //           )}

// //           {/* Submit / Verify Button */}
// //           <StaggerItem>
// //             {!isOtpStep ? (
// //               /* Send OTP button */
// //               <Button
// //                 type="submit"
// //                 className="w-full font-heading font-semibold tracking-wide py-2.5 transition-all duration-200"
// //                 style={{ background: "var(--primary)" }}
// //                 disabled={!isValid || otpLoading}
// //               >
// //                 {otpLoading ? (
// //                   <span className="flex items-center gap-2">
// //                     <LoadingSpinner />
// //                     Sending OTP...
// //                   </span>
// //                 ) : (
// //                   "Send OTP & Continue"
// //                 )}
// //               </Button>
// //             ) : (
// //               /* Verify & Create Account button */
// //               <Button
// //                 type="button"
// //                 onClick={handleVerifyAndSignup}
// //                 className="w-full font-heading font-semibold tracking-wide py-2.5 transition-all duration-200"
// //                 style={{ background: "var(--secondary)" }}
// //                 disabled={!otpComplete || otpLoading || loading.signup}
// //               >
// //                 {otpLoading || loading.signup ? (
// //                   <span className="flex items-center gap-2">
// //                     <LoadingSpinner />
// //                     {otpLoading ? "Verifying..." : "Creating Account..."}
// //                   </span>
// //                 ) : (
// //                   "Verify & Create Account"
// //                 )}
// //               </Button>
// //             )}
// //           </StaggerItem>
// //         </StaggerContainer>
// //       </form>

// //       {/* Terms */}
// //       <p className="text-xs text-muted text-center leading-relaxed">
// //         By creating an account, you agree to our{" "}
// //         <a href="#" className="text-[var(--primary)] hover:underline">
// //           Terms of Service
// //         </a>{" "}
// //         and{" "}
// //         <a href="#" className="text-[var(--primary)] hover:underline">
// //           Privacy Policy
// //         </a>
// //         .
// //       </p>
// //     </div>
// //   );
// // }

// // /* Small inline spinner */
// // function LoadingSpinner() {
// //   return (
// //     <svg
// //       className="animate-spin w-4 h-4"
// //       xmlns="http://www.w3.org/2000/svg"
// //       fill="none"
// //       viewBox="0 0 24 24"
// //     >
// //       <circle
// //         className="opacity-25"
// //         cx="12"
// //         cy="12"
// //         r="10"
// //         stroke="currentColor"
// //         strokeWidth="4"
// //       />
// //       <path
// //         className="opacity-75"
// //         fill="currentColor"
// //         d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
// //       />
// //     </svg>
// //   );
// // }
