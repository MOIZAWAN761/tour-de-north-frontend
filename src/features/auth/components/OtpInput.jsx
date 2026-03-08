// src/features/auth/components/OtpInput.jsx
import { useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { FadeSlideIn } from "@/styles/animations/PageTransition";

export default function OtpInput({
  length = 6,
  onChange,
  onComplete,
  error,
  disabled = false,
  className,
}) {
  const [otp, setOtp] = useState(Array(length).fill(""));
  const inputsRef = useRef([]);

  const handleChange = (index, value) => {
    const digit = value.replace(/\D/g, "").slice(-1);
    const newOtp = [...otp];
    newOtp[index] = digit;
    setOtp(newOtp);

    const fullOtp = newOtp.join("");
    if (onChange) onChange(fullOtp);

    // Auto-focus next box
    if (digit && index < length - 1) {
      inputsRef.current[index + 1]?.focus();
    }

    // ✅ FIX: Check the ARRAY for empty slots — never check string.includes("")
    // because "".includes("") === true always in JS, so onComplete never fired
    const allFilled = newOtp.every((d) => d !== "");
    if (allFilled) {
      console.log("✅ [OtpInput] All", length, "digits filled:", fullOtp);
      if (onComplete) onComplete(fullOtp);
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === "Backspace") {
      if (otp[index]) {
        const newOtp = [...otp];
        newOtp[index] = "";
        setOtp(newOtp);
        if (onChange) onChange(newOtp.join(""));
      } else if (index > 0) {
        inputsRef.current[index - 1]?.focus();
        const newOtp = [...otp];
        newOtp[index - 1] = "";
        setOtp(newOtp);
        if (onChange) onChange(newOtp.join(""));
      }
    }
    if (e.key === "ArrowLeft" && index > 0)
      inputsRef.current[index - 1]?.focus();
    if (e.key === "ArrowRight" && index < length - 1)
      inputsRef.current[index + 1]?.focus();
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, length);

    if (!pastedData) return;

    const newOtp = Array(length).fill("");
    pastedData.split("").forEach((char, i) => {
      newOtp[i] = char;
    });
    setOtp(newOtp);

    const fullOtp = newOtp.join("");
    if (onChange) onChange(fullOtp);

    // Same fix for paste
    const allFilled = newOtp.every((d) => d !== "");
    if (allFilled) {
      console.log("✅ [OtpInput] Pasted & all filled:", fullOtp);
      if (onComplete) onComplete(fullOtp);
    }

    const nextIndex = Math.min(pastedData.length, length - 1);
    inputsRef.current[nextIndex]?.focus();
  };

  const handleFocus = (e) => e.target.select();

  return (
    <FadeSlideIn>
      <div className={cn("space-y-3", className)}>
        <p className="text-sm text-muted text-center">
          Enter the 6-digit code sent to your phone
        </p>

        <div className="flex justify-center gap-2 sm:gap-3">
          {Array(length)
            .fill(null)
            .map((_, index) => (
              <input
                key={index}
                ref={(el) => (inputsRef.current[index] = el)}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={otp[index]}
                onChange={(e) => handleChange(index, e.target.value)}
                onKeyDown={(e) => handleKeyDown(index, e)}
                onPaste={handlePaste}
                onFocus={handleFocus}
                disabled={disabled}
                aria-label={`OTP digit ${index + 1}`}
                className={cn(
                  "w-10 h-12 sm:w-12 sm:h-14 text-center text-lg font-bold",
                  "rounded-xl border-2 outline-none transition-all duration-200",
                  "bg-card text-theme font-heading",
                  error
                    ? "border-red-500 bg-red-50/10"
                    : otp[index]
                      ? "border-[var(--primary)] bg-[var(--primary)]/5"
                      : "border-[var(--border)] focus:border-[var(--primary)]",
                  disabled && "opacity-50 cursor-not-allowed",
                  "focus:ring-2 focus:ring-[var(--primary)]/20",
                )}
              />
            ))}
        </div>

        {error && <p className="text-red-500 text-sm text-center">{error}</p>}
      </div>
    </FadeSlideIn>
  );
}
