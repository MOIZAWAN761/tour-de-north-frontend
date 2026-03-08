// src/features/sos/pages/CreateSosPage.jsx

import { useState, useEffect, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  useCreateSosForSelfMutation,
  useCreateSosForOtherMutation,
  useUpdateSosContextMutation,
} from "@/store/api/sosApi";
import { useGeolocation } from "../hooks/useGeolocation";
import WarningModal from "../components/WarningModal";
import CountdownScreen from "../components/CountdownScreen";
import SosForOtherFormSimple from "../components/SosForOtherForm";
import EmergencyDetailsFormSimple from "../components/EmergencyDetailsForm";
import PageTransition from "@/styles/animations/PageTransition";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogOverlay,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import {
  CheckCircle,
  MapPin,
  Loader2,
  AlertCircle,
  FileText,
  ArrowRight,
  X,
} from "lucide-react";

export default function CreateSosPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const type = searchParams.get("type"); // 'self' or 'other'

  const [step, setStep] = useState("warning"); // warning | countdown | form | success
  const [sosId, setSosId] = useState(null);
  const [showDetailsDialog, setShowDetailsDialog] = useState(false);
  const [locationReady, setLocationReady] = useState(false);
  const [locationAttempts, setLocationAttempts] = useState(0);
  const countdownCompleted = useRef(false);
  const locationTimeoutRef = useRef(null);

  const {
    location,
    error: locationError,
    loading: locationLoading,
    permissionState,
    refetch: refetchLocation,
    startWatching,
    stopWatching,
  } = useGeolocation();

  const [createSosForSelf, { isLoading: isCreatingSelf }] =
    useCreateSosForSelfMutation();
  const [createSosForOther, { isLoading: isCreatingOther }] =
    useCreateSosForOtherMutation();
  const [updateContext, { isLoading: isUpdatingContext }] =
    useUpdateSosContextMutation();

  // Monitor location status
  useEffect(() => {
    if (location && !locationLoading) {
      console.log("📍 Location ready:", location);
      setLocationReady(true);

      // Clear any pending timeout
      if (locationTimeoutRef.current) {
        clearTimeout(locationTimeoutRef.current);
        locationTimeoutRef.current = null;
      }
    } else {
      setLocationReady(false);
    }
  }, [location, locationLoading]);

  // Start watching location when countdown starts
  useEffect(() => {
    if (step === "countdown") {
      console.log("📍 Starting location watch");
      startWatching();

      // Set a maximum wait time for location
      locationTimeoutRef.current = setTimeout(() => {
        if (!locationReady) {
          console.log("📍 Location timeout - forcing refetch");
          refetchLocation();
          setLocationAttempts((prev) => prev + 1);
        }
      }, 8000); // 8 seconds timeout
    }

    return () => {
      if (locationTimeoutRef.current) {
        clearTimeout(locationTimeoutRef.current);
      }
    };
  }, [step, startWatching, refetchLocation, locationReady]);

  // For 'self': warning → countdown → create
  // For 'other': form → create
  useEffect(() => {
    if (type === "other") {
      setStep("form");
    }
  }, [type]);

  // Handle Warning Accept
  const handleWarningAccept = () => {
    setStep("countdown");
    setLocationAttempts(0);
    // Start getting location immediately
    refetchLocation();
  };

  // Handle Countdown Complete
  const handleCountdownComplete = async () => {
    // Prevent double execution
    if (countdownCompleted.current) return;

    console.log("⏰ Countdown complete, checking location...");
    console.log("📍 Location status:", {
      locationReady,
      hasLocation: !!location,
      locationLoading,
      attempts: locationAttempts,
    });

    // If location not ready, wait for it with multiple attempts
    if (!locationReady || !location) {
      console.log("📍 Location not ready, attempting to get it...");

      const maxAttempts = 3;
      let attempts = 0;

      while (attempts < maxAttempts) {
        attempts++;
        setLocationAttempts(attempts);

        // Show attempt toast
        toast.loading(
          `Getting your location (attempt ${attempts}/${maxAttempts})...`,
          {
            id: "location-wait",
          },
        );

        // Try to get location
        try {
          const newLocation = await refetchLocation();
          if (newLocation) {
            console.log("📍 Location obtained on attempt", attempts);
            toast.dismiss("location-wait");
            toast.success("Location captured!");
            break;
          }
        } catch (err) {
          console.log("📍 Location attempt failed:", err);
        }

        // Wait before next attempt
        if (attempts < maxAttempts) {
          await new Promise((resolve) => setTimeout(resolve, 2000));
        }
      }

      toast.dismiss("location-wait");

      // Check if we finally have location
      if (!locationReady || !location) {
        console.log("❌ Could not get location after", maxAttempts, "attempts");

        // Check permission status
        if (permissionState === "denied") {
          toast.error(
            "Location permission denied. Please enable location access in your browser settings.",
          );
        } else {
          toast.error(
            "Could not get your location. Please ensure location services are enabled.",
          );
        }

        navigate("/home/sos");
        return;
      }
    }

    // Double-check location one last time
    if (!location) {
      toast.error("Location not available");
      navigate("/home/sos");
      return;
    }

    // Mark as completed to prevent double execution
    countdownCompleted.current = true;

    try {
      console.log("📤 Sending SOS with location:", location);

      const result = await createSosForSelf({
        latitude: location.latitude,
        longitude: location.longitude,
        locationAccuracy: location.accuracy,
      }).unwrap();

      setSosId(result.data.sosId);
      setStep("success");
      toast.success("SOS sent successfully!");

      // Stop watching location after successful send
      stopWatching();
    } catch (error) {
      console.error("❌ Failed to send SOS:", error);
      toast.error(error?.data?.message || "Failed to send SOS");
      navigate("/home/sos");
    }
  };

  // Handle Form Submit (for 'other')
  const handleFormSubmit = async (data) => {
    if (!location) {
      toast.error("Location not available. Please wait...");
      return;
    }

    try {
      const result = await createSosForOther({
        ...data,
        latitude: location.latitude,
        longitude: location.longitude,
        locationAccuracy: location.accuracy,
      }).unwrap();

      setSosId(result.data.sosId);
      setStep("success");
      toast.success("SOS sent successfully!");
    } catch (error) {
      toast.error(error?.data?.message || "Failed to send SOS");
    }
  };

  // Handle Context Update (from details form)
  const handleContextUpdate = async (formData) => {
    if (!sosId) {
      toast.error("SOS ID not found");
      return;
    }

    try {
      await updateContext({
        sosId,
        ...formData,
      }).unwrap();

      toast.success("Emergency details added successfully");
      setShowDetailsDialog(false);
    } catch (error) {
      toast.error(error?.data?.message || "Failed to add details");
    }
  };

  // Handle Cancel
  const handleCancel = () => {
    stopWatching();
    navigate("/home/sos");
  };

  // Handle Add Details (opens dialog) - only for self SOS
  const handleAddDetails = () => {
    setShowDetailsDialog(true);
  };

  // Reset countdown flag when component unmounts
  useEffect(() => {
    return () => {
      countdownCompleted.current = false;
      if (locationTimeoutRef.current) {
        clearTimeout(locationTimeoutRef.current);
      }
      stopWatching();
    };
  }, [stopWatching]);

  // Check permission on mount
  useEffect(() => {
    if (permissionState === "denied") {
      toast.error(
        "Location access denied. Please enable location in your browser settings.",
      );
    }
  }, [permissionState]);

  // STEP: Warning
  if (step === "warning") {
    return (
      <WarningModal
        isOpen={true}
        onAccept={handleWarningAccept}
        onCancel={handleCancel}
      />
    );
  }

  // STEP: Countdown
  if (step === "countdown") {
    return (
      <CountdownScreen
        onComplete={handleCountdownComplete}
        onCancel={handleCancel}
        locationReady={locationReady}
        locationLoading={locationLoading}
        locationAttempts={locationAttempts}
        permissionState={permissionState}
      />
    );
  }

  // STEP: Form (for 'other')
  if (step === "form") {
    return (
      <PageTransition>
        <div className="min-h-screen p-4">
          <Button variant="ghost" onClick={handleCancel} className="mb-4">
            ← Back
          </Button>

          <h1 className="text-2xl font-heading font-bold mb-2">
            Report Emergency for Someone Else
          </h1>
          <p className="text-muted-foreground text-sm mb-6">
            Provide details about the person who needs help
          </p>

          {locationLoading && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
              <Loader2 className="w-4 h-4 animate-spin" />
              Capturing location...
            </div>
          )}

          {locationError && (
            <div className="flex items-center gap-2 text-sm text-red-500 mb-4">
              <AlertCircle className="w-4 h-4" />
              {locationError}
            </div>
          )}

          {permissionState === "denied" && (
            <div className="flex items-center gap-2 text-sm text-red-500 mb-4 p-3 bg-red-50 rounded-lg">
              <AlertCircle className="w-4 h-4" />
              <span>
                Location access denied. Please enable location in your browser
                settings.
              </span>
            </div>
          )}

          {location && (
            <SosForOtherFormSimple
              onSubmit={handleFormSubmit}
              isLoading={isCreatingOther}
              location={location}
            />
          )}

          {!location && !locationLoading && permissionState !== "denied" && (
            <Card>
              <CardContent className="p-6 text-center">
                <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-3" />
                <p className="text-sm text-muted-foreground">
                  Location is required to send SOS
                </p>
                <Button
                  onClick={refetchLocation}
                  variant="outline"
                  className="mt-3"
                  disabled={locationLoading}
                >
                  {locationLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Getting location...
                    </>
                  ) : (
                    "Try Again"
                  )}
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </PageTransition>
    );
  }

  // STEP: Success
  if (step === "success") {
    return (
      <PageTransition>
        <>
          <div className="min-h-screen flex items-center justify-center p-4">
            <Card className="max-w-md w-full">
              <CardHeader>
                <div className="flex items-center justify-center w-16 h-16 mx-auto mb-4 rounded-full bg-green-100">
                  <CheckCircle className="w-8 h-8 text-green-600" />
                </div>
                <CardTitle className="text-center text-xl">
                  SOS Sent Successfully
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="rounded-lg bg-green-50 p-4 border border-green-200">
                  <p className="text-sm text-green-900 text-center">
                    Police have been notified of your emergency
                  </p>
                  <p className="text-xs text-green-700 text-center mt-2">
                    SOS ID: #{sosId}
                  </p>
                </div>

                {location && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <MapPin className="w-4 h-4" />
                    <span>Location shared with police</span>
                  </div>
                )}

                {/* Add Details Section - ONLY SHOW FOR SELF SOS */}
                {type === "self" && (
                  <div className="rounded-lg bg-amber-50 p-4 border border-amber-200">
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center shrink-0">
                        <FileText className="w-4 h-4 text-amber-600" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-amber-900 text-sm mb-1">
                          Add More Details (Optional)
                        </h3>
                        <p className="text-xs text-amber-700 mb-3">
                          Help responders by providing additional information
                          about the emergency
                        </p>
                        <Button
                          onClick={handleAddDetails}
                          size="sm"
                          className="bg-amber-600 hover:bg-amber-700 text-white text-xs w-full"
                        >
                          Add Details Now
                          <ArrowRight className="w-3 h-3 ml-1" />
                        </Button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Message for Other SOS */}
                {type === "other" && (
                  <div className="rounded-lg bg-blue-50 p-4 border border-blue-200">
                    <p className="text-sm text-blue-700 text-center">
                      All details have been submitted with your report
                    </p>
                  </div>
                )}

                <div className="text-xs text-muted-foreground text-center px-2">
                  <p>
                    {type === "self"
                      ? "You can also add details later from the SOS detail page"
                      : "Thank you for helping someone in need"}
                  </p>
                </div>

                <div className="space-y-2 pt-2">
                  <Button
                    onClick={() => navigate(`/home/sos/${sosId}`)}
                    variant="outline"
                    className="w-full"
                  >
                    View SOS Details
                  </Button>
                  <Button
                    onClick={() => navigate("/home/sos")}
                    variant="ghost"
                    className="w-full text-muted-foreground"
                  >
                    Back to SOS List
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Emergency Details Dialog - Only for Self SOS */}
          {type === "self" && (
            <Dialog
              open={showDetailsDialog}
              onOpenChange={setShowDetailsDialog}
            >
              <DialogOverlay className="bg-black/50 backdrop-blur-sm" />
              <DialogContent className="sm:max-w-md bg-[var(--bg)] border-[var(--border)]">
                <DialogHeader>
                  <DialogTitle className="text-xl font-heading">
                    Tell us what happened
                  </DialogTitle>
                  <p className="text-sm text-muted-foreground">
                    Help responders understand the situation
                  </p>
                </DialogHeader>
                <EmergencyDetailsFormSimple
                  onSubmit={handleContextUpdate}
                  isLoading={isUpdatingContext}
                />
              </DialogContent>
            </Dialog>
          )}
        </>
      </PageTransition>
    );
  }

  return null;
}
