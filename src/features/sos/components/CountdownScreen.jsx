// src/features/sos/components/CountdownScreen.jsx

import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Loader2, MapPin, AlertCircle } from "lucide-react";
import {
  COUNTDOWN_DURATION,
  COUNTDOWN_VIBRATION_PATTERN,
} from "../config/sosConfig";

export default function CountdownScreen({
  onComplete,
  onCancel,
  locationReady,
  locationLoading,
  locationAttempts = 0,
  permissionState = "prompt",
}) {
  const [count, setCount] = useState(COUNTDOWN_DURATION);
  const hasCompletedRef = useRef(false);

  useEffect(() => {
    // Start vibration pattern
    if (navigator.vibrate) {
      navigator.vibrate(COUNTDOWN_VIBRATION_PATTERN);
    }

    // Countdown timer
    const interval = setInterval(() => {
      setCount((prev) => {
        if (prev <= 1) {
          clearInterval(interval);

          // Only complete if location is ready
          if (!hasCompletedRef.current && locationReady) {
            hasCompletedRef.current = true;
            onComplete();
          }

          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [onComplete, locationReady]);

  // Get location status message
  const getLocationStatus = () => {
    if (permissionState === "denied") {
      return {
        icon: <AlertCircle className="w-4 h-4 text-red-300" />,
        text: "Location permission denied",
        color: "text-red-300",
      };
    }
    if (locationReady) {
      return {
        icon: <MapPin className="w-4 h-4" />,
        text: "📍 Location captured",
        color: "text-white",
      };
    }
    if (locationLoading) {
      return {
        icon: <Loader2 className="w-4 h-4 animate-spin" />,
        text:
          locationAttempts > 0
            ? `Getting location (attempt ${locationAttempts}/3)...`
            : "Getting your location...",
        color: "text-white/80",
      };
    }
    return {
      icon: <MapPin className="w-4 h-4 animate-pulse" />,
      text: "Waiting for location...",
      color: "text-white/80",
    };
  };

  const status = getLocationStatus();

  return (
    <div className="fixed inset-0 z-50 bg-red-600 flex flex-col items-center justify-center">
      {/* Pulsing background effect */}
      <motion.div
        className="absolute inset-0 bg-red-700"
        animate={{
          opacity: [0.5, 1, 0.5],
        }}
        transition={{
          duration: 1,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />

      <div className="relative z-10 text-center px-6 w-full max-w-md">
        {/* Countdown number */}
        <motion.div
          key={count}
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 1.5, opacity: 0 }}
          className="text-white"
        >
          <div className="text-9xl font-bold mb-4">{count}</div>
        </motion.div>

        {/* Text */}
        <div className="text-white space-y-2 mb-8">
          <p className="text-2xl font-bold">Sending Emergency SOS</p>
          <p className="text-lg opacity-90">
            Police will be notified in {count} seconds
          </p>

          {/* Location status with better visibility */}
          <div
            className={`flex items-center justify-center gap-2 text-sm mt-6 p-3 rounded-lg bg-black/20 ${status.color}`}
          >
            {status.icon}
            <span>{status.text}</span>
          </div>

          {/* Progress bar */}
          <div className="w-full h-1 bg-white/20 rounded-full mt-4 overflow-hidden">
            <motion.div
              className="h-full bg-white"
              initial={{ width: "100%" }}
              animate={{ width: `${(count / COUNTDOWN_DURATION) * 100}%` }}
              transition={{ duration: 0.5 }}
            />
          </div>
        </div>

        {/* Cancel button */}
        <Button
          size="lg"
          variant="outline"
          onClick={onCancel}
          className="bg-white text-red-600 hover:bg-gray-100 border-2 border-white text-lg px-8 py-6 font-semibold"
        >
          CANCEL SOS
        </Button>

        {/* Permission help */}
        {permissionState === "denied" && (
          <p className="text-white/70 text-xs mt-4">
            Please enable location access in your browser settings
          </p>
        )}
      </div>

      {/* SOS Icon animation */}
      <motion.div
        className="absolute bottom-10 text-white text-6xl"
        animate={{
          scale: [1, 1.2, 1],
          rotate: [0, 10, -10, 0],
        }}
        transition={{
          duration: 0.5,
          repeat: Infinity,
        }}
      >
        🚨
      </motion.div>
    </div>
  );
}
