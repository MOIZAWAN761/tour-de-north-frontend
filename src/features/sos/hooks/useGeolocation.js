// src/features/sos/hooks/useGeolocation.js

import { useState, useEffect, useCallback, useRef } from "react";

export function useGeolocation() {
  const [location, setLocation] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [permissionState, setPermissionState] = useState("prompt"); // 'prompt', 'granted', 'denied'
  const watchIdRef = useRef(null);

  // Check permission status
  useEffect(() => {
    if (navigator.permissions && navigator.permissions.query) {
      navigator.permissions
        .query({ name: "geolocation" })
        .then((result) => {
          setPermissionState(result.state);

          // Listen for permission changes
          result.onchange = () => {
            setPermissionState(result.state);
          };
        })
        .catch(() => {
          // Fallback if permissions API not supported
          setPermissionState("prompt");
        });
    }
  }, []);

  const getCurrentLocation = useCallback(() => {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        const errorMsg = "Geolocation is not supported by your browser";
        setError(errorMsg);
        reject(new Error(errorMsg));
        return;
      }

      setLoading(true);
      setError(null);

      navigator.geolocation.getCurrentPosition(
        (position) => {
          const locationData = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracy: position.coords.accuracy,
            timestamp: position.timestamp,
          };
          setLocation(locationData);
          setLoading(false);
          resolve(locationData);
        },
        (err) => {
          const errorMsg = err.message;
          setError(errorMsg);
          setLoading(false);
          reject(err);
        },
        {
          enableHighAccuracy: true,
          timeout: 15000, // Increased timeout to 15 seconds
          maximumAge: 0, // Always get fresh location
        },
      );
    });
  }, []);

  // Watch location for real-time updates (optional)
  const startWatching = useCallback(() => {
    if (!navigator.geolocation) return;

    if (watchIdRef.current) {
      navigator.geolocation.clearWatch(watchIdRef.current);
    }

    watchIdRef.current = navigator.geolocation.watchPosition(
      (position) => {
        setLocation({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
          timestamp: position.timestamp,
        });
        setLoading(false);
        setError(null);
      },
      (err) => {
        console.error("Watch position error:", err);
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0,
      },
    );
  }, []);

  const stopWatching = useCallback(() => {
    if (watchIdRef.current) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (watchIdRef.current) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, []);

  // Auto-fetch on mount
  useEffect(() => {
    getCurrentLocation().catch(() => {
      // Error handled in the function
    });
  }, [getCurrentLocation]);

  return {
    location,
    error,
    loading,
    permissionState,
    refetch: getCurrentLocation,
    startWatching,
    stopWatching,
  };
}
